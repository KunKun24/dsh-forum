/**
 * Host half of dsh-forum.
 *
 * Reads public GitHub Discussions anonymously through the REST API, and writes
 * (post / comment / reply / upvote) through GraphQL with the token each user
 * stores for themselves under ~/.dsh/dsh-forum/settings.json. The token never
 * reaches the browser: the client only ever sees `hasToken`.
 */
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const name = 'dsh-forum';

export const inject = ['connection'];

const API = 'https://api.github.com';
const UA = 'dsh-forum/0.1.0 (+https://github.com/KunKun24/dsh-forum)';
const DEFAULT_REPO = { owner: 'deepseek-ai', name: 'deepseek-harness' };
const REPOSITORY_ID = 'R_kgDOT3T1gw';
const LIST_TTL_MS = 45_000;
const POST_TTL_MS = 30_000;
const CATEGORY_TTL_MS = 600_000;
const POST_THROTTLE_MS = 60_000;
const COMMENT_THROTTLE_MS = 10_000;
const LIST_PAGE_SIZE = 30;
const MAX_TITLE = 200;
const MAX_BODY = 20_000;

/* ---------------------------------------------------------------- storage */

const dshHome = () => process.env.DSH_HOME || join(homedir(), '.dsh');
const storeDir = () => join(dshHome(), 'dsh-forum');
const settingsPath = () => join(storeDir(), 'settings.json');
const favoritesPath = () => join(storeDir(), 'favorites.json');

function readJson(file, fallback) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJson(file, value) {
  try {
    mkdirSync(storeDir(), { recursive: true, mode: 0o700 });
    writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 });
    try {
      chmodSync(file, 0o600);
    } catch {
      /* best effort on exotic filesystems */
    }
    return true;
  } catch {
    return false;
  }
}

const DEFAULT_ASSETS_REPO = '';
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

const blankSettings = () => ({
  token: '',
  viewer: '',
  assetsRepo: DEFAULT_ASSETS_REPO,
  repo: { owner: DEFAULT_REPO.owner, name: DEFAULT_REPO.name },
  categories: { discussion: 'General', question: 'Q&A' },
  updatedAt: null,
});

function loadSettings() {
  const raw = readJson(settingsPath(), null);
  const base = blankSettings();
  if (!raw || typeof raw !== 'object') return base;
  const token = typeof raw.token === 'string' ? raw.token.trim() : '';
  const owner = typeof raw.repo?.owner === 'string' ? raw.repo.owner.trim() : '';
  const repoName = typeof raw.repo?.name === 'string' ? raw.repo.name.trim() : '';
  const discussion = typeof raw.categories?.discussion === 'string' ? raw.categories.discussion.trim() : '';
  const question = typeof raw.categories?.question === 'string' ? raw.categories.question.trim() : '';
  return {
    token,
    viewer: typeof raw.viewer === 'string' ? raw.viewer.trim() : '',
    assetsRepo:
      typeof raw.assetsRepo === 'string' && /^[\w.-]+\/[\w.-]+$/.test(raw.assetsRepo.trim())
        ? raw.assetsRepo.trim()
        : '',
    repo: {
      owner: owner || base.repo.owner,
      name: repoName || base.repo.name,
    },
    categories: {
      discussion: discussion || base.categories.discussion,
      question: question || base.categories.question,
    },
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : null,
  };
}

let settings = loadSettings();

const tokenHash = (token) => createHash('sha256').update(token).digest('hex').slice(0, 12);
const viewerKey = () => (settings.token ? tokenHash(settings.token) : 'anon');

function favoritesOf(key) {
  const all = readJson(favoritesPath(), {});
  const list = all && typeof all === 'object' ? all[key] : null;
  return Array.isArray(list) ? list.filter((n) => Number.isInteger(n)) : [];
}

function saveFavorites(key, list) {
  const all = readJson(favoritesPath(), {});
  const next = all && typeof all === 'object' ? all : {};
  next[key] = [...new Set(list)].sort((a, b) => b - a);
  return writeJson(favoritesPath(), next);
}

/* --------------------------------------------------------------- plumbing */

function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...headers,
    },
  });
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function github(path, { token, method = 'GET', body, accept } = {}) {
  const headers = {
    'user-agent': UA,
    accept: accept || 'application/vnd.github+json',
    'x-github-api-version': '2022-11-28',
  };
  if (token) headers.authorization = `Bearer ${token}`;
  if (body !== undefined) headers['content-type'] = 'application/json';
  const response = await fetch(`${API}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: response.status, headers: response.headers, data };
}

async function graphql(token, query, variables) {
  const response = await fetch(`${API}/graphql`, {
    method: 'POST',
    headers: {
      'user-agent': UA,
      authorization: `Bearer ${token}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(15_000),
  });
  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  return { status: response.status, data };
}

function rateLimited(headers) {
  return headers?.get('x-ratelimit-remaining') === '0';
}

function rateLimitReset(headers) {
  const raw = headers?.get('x-ratelimit-reset');
  const seconds = raw ? Number(raw) : 0;
  if (!seconds) return null;
  return new Date(seconds * 1000).toISOString();
}

/** Turn a GitHub failure into one code the client knows how to phrase. */
function classify(status, data, headers) {
  const message = typeof data?.message === 'string' ? data.message : '';
  if (status === 401) return { code: 'auth_invalid' };
  if ((status === 403 || status === 429) && (rateLimited(headers) || /rate limit/i.test(message))) {
    return { code: 'rate_limited', resetAt: rateLimitReset(headers) };
  }
  if (status === 403 && /not accessible|insufficient|scope/i.test(message)) return { code: 'scope' };
  if (status === 404) return { code: 'not_found' };
  if (status === 422) return { code: 'validation', detail: message };
  if (status >= 500) return { code: 'upstream' };
  if (/discussioncategories|category/i.test(message)) return { code: 'category' };
  return { code: 'unknown', detail: message || `http ${status}` };
}

/* ------------------------------------------------------------------ cache */

const cache = new Map();

async function cached(key, ttl, produce) {
  const hit = cache.get(key);
  const now = Date.now();
  if (hit && now - hit.at < ttl) return hit.value;
  const value = await produce();
  cache.set(key, { at: now, value });
  return value;
}

const throttles = new Map();

function throttled(key, ms) {
  const now = Date.now();
  const last = throttles.get(key) ?? 0;
  if (now - last < ms) return Math.ceil((ms - (now - last)) / 1000);
  throttles.set(key, now);
  return 0;
}

/* -------------------------------------------------------------- read side */

function shapeDiscussion(d) {
  return {
    number: d.number,
    title: d.title,
    author: d.user?.login ?? 'ghost',
    category: d.category?.name ?? '',
    answerable: Boolean(d.category?.is_answerable ?? d.answerable),
    createdAt: d.created_at,
    updatedAt: d.updated_at,
    comments: d.comments ?? 0,
    upvotes: Number.isFinite(d?.reactions?.['+1']) ? d.reactions['+1'] : null,
    locked: Boolean(d.locked),
    htmlUrl: d.html_url,
  };
}

function lastPageFrom(link) {
  if (!link) return null;
  const match = /[?&]page=(\d+)[^>]*>;\s*rel="last"/.exec(link);
  return match ? Number(match[1]) : null;
}

async function discussionPage(page) {
  const { owner, name } = settings.repo;
  const path = `/repos/${owner}/${name}/discussions?per_page=100&page=${page}`;
  const result = await github(path, { token: settings.token || undefined });
  if (result.status !== 200) return { error: classify(result.status, result.data, result.headers) };
  const rows = Array.isArray(result.data) ? result.data : [];
  return { rows, link: result.headers?.get?.('link') ?? null };
}

async function fetchDiscussions({ page = 1 } = {}) {
  // GitHub's REST discussions endpoint ignores sort/direction and always answers in
  // creation order, so the newest activity lives on the last pages. Walk to the tail
  // and order that window ourselves.
  const first = await discussionPage(1);
  if (first.error) return first;
  const last = lastPageFrom(first.link) ?? 1;
  const pages = last <= 1 ? [1] : [Math.max(1, last - 1), last];
  const rows = [];
  for (const index of pages) {
    if (index === 1) {
      rows.push(...first.rows);
      continue;
    }
    const chunk = await discussionPage(index);
    if (chunk.error) break;
    rows.push(...chunk.rows);
  }
  const seen = new Set();
  const items = rows
    .map(shapeDiscussion)
    .filter((item) => (seen.has(item.number) ? false : seen.add(item.number)))
    .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
  const start = (page - 1) * LIST_PAGE_SIZE;
  const slice = items.slice(start, start + LIST_PAGE_SIZE);
  return { items: slice, page, hasMore: start + LIST_PAGE_SIZE < items.length };
}

function clampNumber(value, min, max) {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.trunc(value)));
}

const DISCUSSION_FIELDS = `
  number
  title
  createdAt
  updatedAt
  url
  locked
  upvoteCount
  viewerHasUpvoted
  category { name isAnswerable }
  author { login }
  comments { totalCount }
`;

function shapeNode(node) {
  return {
    number: node.number,
    title: node.title,
    author: node.author?.login ?? 'ghost',
    category: node.category?.name ?? '',
    answerable: Boolean(node.category?.isAnswerable),
    createdAt: node.createdAt,
    updatedAt: node.updatedAt,
    comments: node.comments?.totalCount ?? 0,
    upvotes: Number.isFinite(node.upvoteCount) ? node.upvoteCount : null,
    upvoted: Boolean(node.viewerHasUpvoted),
    locked: Boolean(node.locked),
    htmlUrl: node.url,
  };
}

function gqlFailure(result) {
  if (result.status !== 200) return { error: classify(result.status, result.data, result.headers) };
  const message = result.data?.errors?.[0]?.message;
  if (message) {
    return { error: { code: /scope|permission|not accessible/i.test(message) ? 'scope' : 'upstream', detail: message } };
  }
  return null;
}

/** Cursor paging over the repository, newest activity first. Needs a token. */
async function listByCursor({ after = null, first = LIST_PAGE_SIZE } = {}) {
  const { owner, name } = settings.repo;
  const result = await graphql(
    settings.token,
    `query ($owner: String!, $name: String!, $first: Int!, $after: String) {
      repository(owner: $owner, name: $name) {
        discussions(first: $first, after: $after, orderBy: { field: UPDATED_AT, direction: DESC }) {
          totalCount
          pageInfo { hasNextPage endCursor }
          nodes { ${DISCUSSION_FIELDS} }
        }
      }
    }`,
    { owner, name, first, after },
  );
  const failure = gqlFailure(result);
  if (failure) return failure;
  const connection = result.data?.data?.repository?.discussions;
  if (!connection) return { error: { code: 'upstream', detail: 'empty discussions connection' } };
  return {
    items: (connection.nodes ?? []).map(shapeNode),
    pageInfo: {
      hasNextPage: Boolean(connection.pageInfo?.hasNextPage),
      endCursor: connection.pageInfo?.endCursor ?? null,
    },
    total: Number.isFinite(connection.totalCount) ? connection.totalCount : null,
    mode: 'cursor',
  };
}

/** GitHub's discussion search; returns the same row shape as the list. Needs a token. */
async function searchByKeyword({ query, first = LIST_PAGE_SIZE } = {}) {
  const { owner, name } = settings.repo;
  const result = await graphql(
    settings.token,
    `query ($q: String!, $first: Int!) {
      search(query: $q, type: DISCUSSION, first: $first) {
        discussionCount
        nodes { ... on Discussion { ${DISCUSSION_FIELDS} } }
      }
    }`,
    { q: `repo:${owner}/${name} ${query}`, first },
  );
  const failure = gqlFailure(result);
  if (failure) return failure;
  const payload = result.data?.data?.search;
  if (!payload) return { error: { code: 'upstream', detail: 'empty search payload' } };
  return {
    items: (payload.nodes ?? []).filter(Boolean).map(shapeNode),
    total: payload.discussionCount ?? null,
    mode: 'search',
  };
}

async function fetchPost(number) {
  const { owner, name } = settings.repo;
  const discussion = await github(`/repos/${owner}/${name}/discussions/${number}`, {
    token: settings.token || undefined,
  });
  if (discussion.status !== 200) {
    return { error: classify(discussion.status, discussion.data, discussion.headers) };
  }
  const comments = [];
  let page = 1;
  for (; page <= 5; page += 1) {
    const chunk = await github(
      `/repos/${owner}/${name}/discussions/${number}/comments?per_page=100&page=${page}`,
      { token: settings.token || undefined },
    );
    if (chunk.status !== 200) {
      if (page === 1) return { error: classify(chunk.status, chunk.data, chunk.headers) };
      break;
    }
    const rows = Array.isArray(chunk.data) ? chunk.data : [];
    for (const row of rows) {
      comments.push({
        id: row.id,
        nodeId: row.node_id,
        parentId: row.parent_id ?? null,
        body: row.body ?? '',
        author: row.user?.login ?? 'ghost',
        createdAt: row.created_at,
        htmlUrl: row.html_url,
      });
    }
    if (rows.length < 100) break;
  }
  const seen = new Set(comments.map((c) => c.id));
  for (const comment of comments) {
    if (comment.parentId && !seen.has(comment.parentId)) comment.parentId = null;
  }
  const node = settings.token ? await discussionNode(number) : null;
  const shaped = shapeDiscussion(discussion.data);
  return {
    post: {
      ...shaped,
      body: discussion.data.body ?? '',
      nodeId: discussion.data.node_id,
      commentsList: comments,
      viewerHasUpvoted: node && !node.error ? node.viewerHasUpvoted : null,
      upvoteCount: node && !node.error ? node.reactionCount : shaped.upvotes,
    },
  };
}

/* ------------------------------------------------------------- write side */

async function viewerLogin(token) {
  const me = await github('/user', { token });
  if (me.status !== 200) return { error: classify(me.status, me.data, me.headers) };
  return { login: me.data?.login ?? '' };
}

async function categoryMap(token) {
  const { owner, name } = settings.repo;
  return cached(`cat:${owner}/${name}`, CATEGORY_TTL_MS, async () => {
    const result = await graphql(
      token,
      'query($owner:String!,$name:String!){repository(owner:$owner,name:$name){hasDiscussionsEnabled discussionCategories(first:25){nodes{id name isAnswerable}}}}',
      { owner, name },
    );
    if (result.status !== 200) return { error: classify(result.status, result.data, null) };
    const errors = result.data?.errors;
    if (Array.isArray(errors) && errors.length) {
      return { error: { code: 'scope', detail: errors[0]?.message ?? '' } };
    }
    const repo = result.data?.data?.repository;
    if (!repo) return { error: { code: 'not_found' } };
    const nodes = repo.discussionCategories?.nodes ?? [];
    return {
      hasDiscussions: Boolean(repo.hasDiscussionsEnabled),
      categories: nodes.map((n) => ({ id: n.id, name: n.name, answerable: Boolean(n.isAnswerable) })),
    };
  });
}

function pickCategory(map, kind) {
  if (!map || !Array.isArray(map.categories)) return null;
  const wanted = kind === 'question' ? settings.categories.question : settings.categories.discussion;
  const exact = map.categories.find((c) => c.name.toLowerCase() === wanted.toLowerCase());
  if (exact) return exact;
  if (kind === 'question') {
    const answerable = map.categories.find((c) => c.answerable);
    if (answerable) return answerable;
  }
  return map.categories.find((c) => !c.answerable) ?? map.categories[0] ?? null;
}

async function discussionNode(number) {
  const { owner, name } = settings.repo;
  const result = await graphql(
    settings.token,
    'query($owner:String!,$name:String!,$n:Int!){repository(owner:$owner,name:$name){discussion(number:$n){id title locked viewerHasUpvoted upvoteCount}}}',
    { owner, name, n: number },
  );
  const errors = result.data?.errors;
  if (Array.isArray(errors) && errors.length) return { error: classify(result.status, result.data, null) };
  const d = result.data?.data?.repository?.discussion;
  if (!d) return { error: { code: 'not_found' } };
  return {
    id: d.id,
    title: d.title,
    locked: Boolean(d.locked),
    viewerHasUpvoted: Boolean(d.viewerHasUpvoted),
    reactionCount: d.upvoteCount ?? 0,
  };
}

/* ----------------------------------------------------------------- routes */

function guardWrite(request) {
  const headers = request.headers;
  if (headers.get('x-dsh-forum') !== '1') return 'forbidden';
  const origin = headers.get('origin') || headers.get('referer') || '';
  const self = (headers.get('host') || '').toLowerCase();
  if (origin) {
    const host = origin.replace(/^[a-z]+:\/\//i, '').split('/')[0].toLowerCase();
    if (!self || host !== self) return 'forbidden';
  } else {
    const site = (headers.get('sec-fetch-site') || '').toLowerCase();
    if (site && site !== 'same-origin' && site !== 'none') return 'forbidden';
  }
  return null;
}

function readBody(request) {
  return request
    .json()
    .then((value) => (value && typeof value === 'object' ? value : {}))
    .catch(() => ({}));
}

export function apply(ctx) {
  ctx.effect(() =>
    ctx.connection.fetch.register({
      path: '/api/dsh-forum/config',
      methods: ['GET', 'POST'],
      requestBody: 'buffered',
      fetch: async (request) => {
        if (request.method === 'POST') {
          const denied = guardWrite(request);
          if (denied) return json({ ok: false, error: denied }, 403);
          const body = await readBody(request);
          const token = typeof body.token === 'string' ? body.token.trim() : null;
          if (token === null) return json({ ok: false, error: 'token_required' }, 400);
          if (token === '') {
            settings = { ...settings, token: '', viewer: '', updatedAt: new Date().toISOString() };
            writeJson(settingsPath(), settings);
            return json({ ok: true, hasToken: false, viewer: null });
          }
          const viewer = await viewerLogin(token);
          if (viewer.error) return json({ ok: false, error: viewer.error.code }, 400);
          const next = {
            ...settings,
            token,
            viewer: viewer.login,
            repo: {
              owner: typeof body.repoOwner === 'string' && body.repoOwner.trim() ? body.repoOwner.trim() : settings.repo.owner,
              name: typeof body.repoName === 'string' && body.repoName.trim() ? body.repoName.trim() : settings.repo.name,
            },
            categories: {
              discussion:
                typeof body.categoryDiscussion === 'string' && body.categoryDiscussion.trim()
                  ? body.categoryDiscussion.trim()
                  : settings.categories.discussion,
              question:
                typeof body.categoryQuestion === 'string' && body.categoryQuestion.trim()
                  ? body.categoryQuestion.trim()
                  : settings.categories.question,
            },
            assetsRepo:
              typeof body.assetsRepo === 'string' && /^[\w.-]+\/[\w.-]+$/.test(body.assetsRepo.trim())
                ? body.assetsRepo.trim()
                : settings.assetsRepo,
            updatedAt: new Date().toISOString(),
          };
          settings = next;
          const saved = writeJson(settingsPath(), { ...next });
          cache.clear();
          return json({ ok: true, hasToken: true, viewer: { login: viewer.login }, saved });
        }
        if (settings.token && !settings.viewer) {
          // Older builds saved the token without remembering who it belongs to; resolve
          // once so the header can show the account name after a reload.
          const cachedViewer = await cached('viewer', CATEGORY_TTL_MS, () => viewerLogin(settings.token));
          if (!cachedViewer.error && cachedViewer.login) {
            settings = { ...settings, viewer: cachedViewer.login };
            writeJson(settingsPath(), { ...settings });
          }
        }
        return json({
          ok: true,
          hasToken: Boolean(settings.token),
          readOnly: !settings.token,
          repo: { ...settings.repo, hasDiscussions: true },
          categories: { ...settings.categories },
          assetsRepo: settings.assetsRepo,
          viewer: settings.viewer ? { login: settings.viewer } : null,
          favorites: favoritesOf(viewerKey()),
          limits: {
            listTtlMs: LIST_TTL_MS,
            postTtlMs: POST_TTL_MS,
            postThrottleMs: POST_THROTTLE_MS,
            commentThrottleMs: COMMENT_THROTTLE_MS,
          },
        });
      },
    }),
  );

  ctx.effect(() =>
    ctx.connection.fetch.register({
      path: '/api/dsh-forum/list',
      methods: ['GET'],
      requestBody: 'buffered',
      fetch: async (request) => {
        const url = new URL(request.url);
        const page = Math.max(1, Number(url.searchParams.get('page') || '1'));
        const kind = url.searchParams.get('kind') || 'all';
        const after = url.searchParams.get('after') || null;
        const first = clampNumber(Number(url.searchParams.get('first') || LIST_PAGE_SIZE), 5, 50);
        const key = after
          ? `list:c:${after}:${kind}:${settings.repo.owner}/${settings.repo.name}`
          : `list:p:${page}:${kind}:${settings.repo.owner}/${settings.repo.name}`;
        const result = await cached(key, LIST_TTL_MS, async () => {
          // Signed-in users get real cursor paging (pageInfo); visitors without a token
          // fall back to GitHub's offset paging so the panel stays readable.
          const data = settings.token
            ? await listByCursor({ after, first })
            : await fetchDiscussions({ page });
          if (data.error) return { ok: false, error: data.error };
          let items = data.items;
          if (kind === 'question') items = items.filter((item) => item.answerable);
          if (kind === 'discussion') items = items.filter((item) => !item.answerable);
          const pageInfo = data.pageInfo ?? { hasNextPage: Boolean(data.hasMore), endCursor: null };
          return {
            ok: true,
            items,
            page,
            pageInfo,
            total: kind === 'all' && Number.isFinite(data.total) ? data.total : null,
            pageSize: first,
            mode: data.mode ?? 'offset',
            favorites: favoritesOf(viewerKey()),
          };
        });
        return json(result.ok ? result : { ok: false, error: result.error });
      },
    }),
  );

  ctx.effect(() =>
    ctx.connection.fetch.register({
      path: '/api/dsh-forum/search',
      methods: ['GET'],
      requestBody: 'buffered',
      fetch: async (request) => {
        const url = new URL(request.url);
        const q = (url.searchParams.get('q') || '').trim().slice(0, 120);
        if (!q) return json({ ok: false, error: { code: 'validation', detail: 'empty query' } });
        if (!settings.token) return json({ ok: false, error: { code: 'auth_required' } });
        const first = clampNumber(Number(url.searchParams.get('first') || LIST_PAGE_SIZE), 5, 50);
        const key = `search:${q}:${first}:${settings.repo.owner}/${settings.repo.name}`;
        const result = await cached(key, LIST_TTL_MS, async () => {
          const data = await searchByKeyword({ query: q, first });
          if (data.error) return { ok: false, error: data.error };
          return { ok: true, items: data.items, total: data.total, favorites: favoritesOf(viewerKey()) };
        });
        return json(result);
      },
    }),
  );

  ctx.effect(() =>
    ctx.connection.fetch.register({
      path: '/api/dsh-forum/post',
      methods: ['GET', 'POST'],
      requestBody: 'buffered',
      fetch: async (request) => {
        if (request.method === 'POST') {
          const denied = guardWrite(request);
          if (denied) return json({ ok: false, error: denied }, 403);
          if (!settings.token) return json({ ok: false, error: 'auth_required' }, 401);
          const body = await readBody(request);
          const title = typeof body.title === 'string' ? body.title.trim() : '';
          const text = typeof body.body === 'string' ? body.body.trim() : '';
          const kind = body.kind === 'question' ? 'question' : 'discussion';
          if (title.length < 5 || title.length > MAX_TITLE) return json({ ok: false, error: 'title_invalid' }, 400);
          if (text.length < 10 || text.length > MAX_BODY) return json({ ok: false, error: 'body_invalid' }, 400);
          const wait = throttled(`${viewerKey()}:post`, POST_THROTTLE_MS);
          if (wait) return json({ ok: false, error: 'throttled', retryAfter: wait }, 429);
          const map = await categoryMap(settings.token);
          if (map.error) return json({ ok: false, error: map.error.code }, 400);
          if (!map.hasDiscussions) return json({ ok: false, error: 'no_discussions' }, 400);
          const category = pickCategory(map, kind);
          if (!category) return json({ ok: false, error: 'category' }, 400);
          const { owner, name } = settings.repo;
          const repoId = REPOSITORY_ID;
          void owner;
          void name;
          const mutation = `mutation($repoId:ID!,$categoryId:ID!,$title:String!,$body:String!){createDiscussion(input:{repositoryId:$repoId,categoryId:$categoryId,title:$title,body:$body}){discussion{number url id}}}`;
          const created = await graphql(settings.token, mutation, {
            repoId,
            categoryId: category.id,
            title,
            body: text,
          });
          const errors = created.data?.errors;
          if (Array.isArray(errors) && errors.length) {
            const message = errors[0]?.message ?? '';
            if (/categor/i.test(message)) return json({ ok: false, error: 'category', detail: message }, 400);
            return json({ ok: false, error: classify(created.status, { message }, null).code, detail: message }, 400);
          }
          const discussion = created.data?.data?.createDiscussion?.discussion;
          if (!discussion) return json({ ok: false, error: 'unknown' }, 502);
          cache.clear();
          return json({
            ok: true,
            post: { number: discussion.number, url: discussion.url, category: category.name },
          });
        }
        const number = Number(new URL(request.url).searchParams.get('number') || '0');
        if (!Number.isInteger(number) || number <= 0) return json({ ok: false, error: 'bad_number' }, 400);
        const result = await cached(`post:${number}:${settings.repo.owner}/${settings.repo.name}`, POST_TTL_MS, async () => {
          const data = await fetchPost(number);
          if (data.error) return { ok: false, error: data.error };
          return { ok: true, post: data.post, favorites: favoritesOf(viewerKey()) };
        });
        return json(result.ok ? result : { ok: false, error: result.error });
      },
    }),
  );

  ctx.effect(() =>
    ctx.connection.fetch.register({
      path: '/api/dsh-forum/comment',
      methods: ['POST'],
      requestBody: 'buffered',
      fetch: async (request) => {
        const denied = guardWrite(request);
        if (denied) return json({ ok: false, error: denied }, 403);
        if (!settings.token) return json({ ok: false, error: 'auth_required' }, 401);
        const body = await readBody(request);
        const number = Number(body.number || 0);
        const text = typeof body.body === 'string' ? body.body.trim() : '';
        const replyToId = typeof body.replyToId === 'string' && body.replyToId ? body.replyToId : null;
        if (!Number.isInteger(number) || number <= 0) return json({ ok: false, error: 'bad_number' }, 400);
        if (text.length < 1 || text.length > MAX_BODY) return json({ ok: false, error: 'body_invalid' }, 400);
        const wait = throttled(`${viewerKey()}:comment`, COMMENT_THROTTLE_MS);
        if (wait) return json({ ok: false, error: 'throttled', retryAfter: wait }, 429);
        const target = await discussionNode(number);
        if (target.error) return json({ ok: false, error: target.error.code }, 400);
        if (target.locked) return json({ ok: false, error: 'locked' }, 400);
        const mutation = `mutation($discussionId:ID!,$body:String!,$replyToId:ID){addDiscussionComment(input:{discussionId:$discussionId,body:$body,replyToId:$replyToId}){comment{id url}}}`;
        const created = await graphql(settings.token, mutation, {
          discussionId: target.id,
          body: text,
          replyToId,
        });
        const errors = created.data?.errors;
        if (Array.isArray(errors) && errors.length) {
          const message = errors[0]?.message ?? '';
          return json({ ok: false, error: 'unknown', detail: message }, 400);
        }
        const comment = created.data?.data?.addDiscussionComment?.comment;
        if (!comment) return json({ ok: false, error: 'unknown', detail: JSON.stringify(created.data).slice(0, 300) }, 502);
        cache.delete(`post:${number}:${settings.repo.owner}/${settings.repo.name}`);
        cache.delete(`list:1:all:${settings.repo.owner}/${settings.repo.name}`);
        return json({ ok: true, comment: { id: comment.id, url: comment.url } });
      },
    }),
  );

  ctx.effect(() =>
    ctx.connection.fetch.register({
      path: '/api/dsh-forum/like',
      methods: ['POST'],
      requestBody: 'buffered',
      fetch: async (request) => {
        const denied = guardWrite(request);
        if (denied) return json({ ok: false, error: denied }, 403);
        if (!settings.token) return json({ ok: false, error: 'auth_required' }, 401);
        const body = await readBody(request);
        const number = Number(body.number || 0);
        if (!Number.isInteger(number) || number <= 0) return json({ ok: false, error: 'bad_number' }, 400);
        const wait = throttled(`${viewerKey()}:like`, 1000);
        if (wait) return json({ ok: false, error: 'throttled', retryAfter: wait }, 429);
        const target = await discussionNode(number);
        if (target.error) return json({ ok: false, error: target.error.code }, 400);
        const on = typeof body.on === 'boolean' ? body.on : !target.viewerHasUpvoted;
        const mutation = on
          ? 'mutation($subjectId:ID!){addReaction(input:{subjectId:$subjectId,content:THUMBS_UP}){reaction{content}}}'
          : 'mutation($subjectId:ID!){removeReaction(input:{subjectId:$subjectId,content:THUMBS_UP}){reaction{content}}}';
        const result = await graphql(settings.token, mutation, { subjectId: target.id });
        const errors = result.data?.errors;
        if (Array.isArray(errors) && errors.length) {
          const message = errors[0]?.message ?? '';
          if (/already been taken|only has one/i.test(message)) {
            return json({ ok: true, upvoted: on, count: target.reactionCount });
          }
          return json({ ok: false, error: 'unknown', detail: message }, 400);
        }
        const after = await fetchPost(number);
        cache.delete(`post:${number}:${settings.repo.owner}/${settings.repo.name}`);
        return json({
          ok: true,
          upvoted: on,
          count: after.error ? target.reactionCount : after.post.upvoteCount ?? after.post.upvotes ?? 0,
        });
      },
    }),
  );

  ctx.effect(() =>
    ctx.connection.fetch.register({
      path: '/api/dsh-forum/upload',
      methods: ['POST'],
      requestBody: 'buffered',
      fetch: async (request) => {
        const denied = guardWrite(request);
        if (denied) return json({ ok: false, error: denied }, 403);
        if (!settings.token) return json({ ok: false, error: 'auth_required' }, 401);
        const body = await readBody(request);
        const rawName = typeof body.filename === 'string' ? body.filename : '';
        const content = typeof body.content === 'string' ? body.content.replace(/^data:[^,]+,/, '') : '';
        const ext = (rawName.match(/\.[a-z0-9]+$/i)?.[0] || '').toLowerCase();
        if (!['.png', '.jpg', '.jpeg', '.gif', '.webp'].includes(ext)) {
          return json({ ok: false, error: 'bad_image_type' }, 400);
        }
        if (!content) return json({ ok: false, error: 'bad_image' }, 400);
        const size = Math.floor((content.length * 3) / 4);
        if (size > MAX_UPLOAD_BYTES) return json({ ok: false, error: 'image_too_large', limit: MAX_UPLOAD_BYTES }, 413);
        const safe = (rawName.replace(/\.[a-z0-9]+$/i, '').replace(/[^\w.-]+/g, '-').slice(0, 40) || 'image') + ext;
        const now = new Date();
        const path = `forum/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}/${randomUUID().slice(0, 8)}-${safe}`;
        if (!settings.assetsRepo) return json({ ok: false, error: 'assets_repo_unset' }, 400);
        const [owner, name] = settings.assetsRepo.split('/');
        const result = await github(`/repos/${owner}/${name}/contents/${path}`, {
          token: settings.token,
          method: 'PUT',
          body: { message: `chore: add ${safe} from dsh-forum`, content },
        });
        if (result.status >= 400) {
          if (result.status === 404) return json({ ok: false, error: 'assets_repo_missing', repo: settings.assetsRepo }, 404);
          if (result.status === 403) return json({ ok: false, error: 'scope' }, 403);
          if (result.status === 422) return json({ ok: false, error: 'assets_conflict' }, 409);
          return json({ ok: false, error: 'upstream', status: result.status, detail: JSON.stringify(result.data).slice(0, 200) }, 502);
        }
        const url = result.data?.content?.download_url || '';
        if (!url) return json({ ok: false, error: 'assets_url_missing' }, 502);
        return json({ ok: true, url, path, repo: settings.assetsRepo });
      },
    }),
  );

  ctx.effect(() =>
    ctx.connection.fetch.register({
      path: '/api/dsh-forum/favorite',
      methods: ['POST'],
      requestBody: 'buffered',
      fetch: async (request) => {
        const denied = guardWrite(request);
        if (denied) return json({ ok: false, error: denied }, 403);
        const body = await readBody(request);
        const number = Number(body.number || 0);
        if (!Number.isInteger(number) || number <= 0) return json({ ok: false, error: 'bad_number' }, 400);
        const key = viewerKey();
        const current = favoritesOf(key);
        const on = typeof body.on === 'boolean' ? body.on : !current.includes(number);
        const next = on ? [...current, number] : current.filter((n) => n !== number);
        const saved = saveFavorites(key, next);
        return json({ ok: true, favorited: on, favorites: next, saved });
      },
    }),
  );
}
