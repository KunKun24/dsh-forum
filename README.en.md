# dsh-forum · Community

[简体中文](README.md) · [English](README.en.md)

![version](https://img.shields.io/badge/version-0.3.0-blue)
![license](https://img.shields.io/badge/license-MIT-green)
![dsh](https://img.shields.io/badge/DSH-%E2%89%A50.2.0--rc.2-5B54C8)
![AIGC](https://img.shields.io/badge/AIGC-assisted-8A63D2)
[![downloads](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/KunKun24/dsh-plugin-stats/main/badges/dsh-forum.json)](https://github.com/KunKun24/dsh-plugin-stats)

Browse the official community right from the DSH sidebar: read, post, ask, comment, reply, like, and save — all inside the panel.

![Community panel demo](assets/demo.gif)

> A DeepSeek Harness (DSH) plugin. Requires DSH 0.2.0-rc.2 or newer.

## What it does

DSH's community lives in GitHub Discussions of [`deepseek-ai/deepseek-harness`](https://github.com/deepseek-ai/deepseek-harness/discussions). This plugin brings that list and the posting flow into the sidebar — no tab switching, no Markdown syntax to remember: write, hit publish, and it is a real Discussion.

It reads and writes a **public community**, not your private notes:

- **Read**: no setup at all — the plugin reads the public list anonymously.
- **Write**: posts, questions, comments, replies and likes are published **as your own GitHub account**, visible to everyone on GitHub, with your username as the author.

## Features

- **List and thread view**: Latest / Questions, newest first, with category, author, time, comment count and upvotes inline
- **Posting and asking are full pages**, not a strip above the list
- **Real Markdown**: headings, bold, italic, strikethrough, inline code, fenced code, quotes, ordered/unordered lists, links and images — for both posts and comments
- **Preview toggle in the editor**: write on the left, hit Preview to see the rendered result; toolbar inserts bold, code, quote, list and link
- **Three ways to add images**: paste an image URL, press Ctrl+V in the body to upload a clipboard image, or use Upload image to commit a local file to your own asset repo and insert `![image](url)`
- **Drafts autosave**: 0.4 s after you stop typing, title and body are stored on this device; reload or reopen the panel and keep writing. Cleared automatically after a successful publish
- **Comments and replies**: Markdown-aware, threaded by `parent_id`, two levels of indentation
- **Likes**: written as GitHub Upvote reactions; counts are readable anonymously, and the state survives reloads
- **Saved threads**: one bookmark click on any row or post; the **Saved** tab brings them back and lets you un-save (stored on this machine, see Data & privacy)
- **Paging**: the list ends with Previous / Page N of M · T posts, 30 posts per page; with a token this uses GitHub's Discussions cursor paging (`pageInfo` + `totalCount`), without one it falls back to offset paging (no total, so it shows Page N plus More available / End of list). Previous is disabled on page 1, Next when `hasNextPage` is false
- **Unread counter**: posts updated since the last "mark read" are summed up as "N new" and clear with one click
- **Search**: keyword search over titles and bodies, reusing the same list rows (upvote, save, open); no matches shows an empty state, clearing the box returns to the normal list. Search uses GitHub's discussion search and needs a token
- **Read-only without a token**: browsing works with no setup; only write actions prompt you to configure one
- **Minimal black & white**: follows DSH theme variables, inline SVG line icons only, no image icons or emoji

## Install

### From source (current stage)

```bash
dsh plugin --profile web add /path/to/dsh-forum
```

### From GitHub (after release)

```bash
dsh plugin --profile web add https://github.com/KunKun24/dsh-forum
```

Reload the page afterwards; a "Community" entry appears at the bottom of the left sidebar.

## Usage

### 1. Read — no token needed

Click Community in the sidebar. The list loads right away; click a row to open the thread with Markdown rendered.

### 2. Write — configure a GitHub token

Top-right gear → paste token → verify. Once verified the header shows `@your-name`.

Only Discussions permission is needed:

| Token type | Scopes |
|---|---|
| Classic PAT | `public_repo` (or `repo`) |
| Fine-grained PAT | **Discussions: Read and write** on `deepseek-ai/deepseek-harness`, plus account-level **Metadata: Read** |

> The token never goes to a third party: it is stored on this machine at `~/.dsh/dsh-forum/settings.json` (mode `0600`) and used server-side to call `api.github.com`. The browser only learns whether a token exists — never the token itself.

### 3. Uploading images (optional)

GitHub exposes no image upload API for Discussions (the web UI uses GitHub's own image host). To upload from the panel you need a public repo acting as your image host:

1. Create a public repo, e.g. `your-name/forum-assets`
2. Add `Contents: Read and write` to the token (classic `public_repo` is enough)
3. Gear → "Image repo (optional)" → `your-name/forum-assets` → save

"Upload image" then commits to `forum/YYYY/MM/` and inserts a `raw.githubusercontent.com` URL. Without it you can still paste image URLs.

## Configuration

Two settings, both kept on the host side:

| Setting | Meaning | Default |
|---|---|---|
| GitHub token | Used for writes (post/comment/like/upload), stored `0600` | empty |
| Image repo | Where uploaded images are committed, `owner/repo` | empty |

The plugin follows DSH's `DSH_HOME`: settings and saves live in `$DSH_HOME/dsh-forum/settings.json` and `favorites.json`.

## Data & privacy

- **Content is public**: posts, comments and likes created through the plugin live in the public Discussions of `deepseek-ai/deepseek-harness`, carry your GitHub username, and anyone can read or reply to them on GitHub.
- **Token stays local**: stored at `~/.dsh/dsh-forum/settings.json` with mode `0600`; never written to browser localStorage, never sent anywhere except GitHub.
- **Saves stay local**: GitHub Discussions has no "save/bookmark" API, so saves are a list of numbers in `~/.dsh/dsh-forum/favorites.json`. **Not synced across devices, lost on reinstall, invisible to others.**
- **No telemetry**: no usage data is reported; the only network calls are to the GitHub API.
- **Write-side protection**: host routes require a DSH session, a same-origin request and a custom header, so other web pages cannot post with your token; posting is throttled to one per 60s and commenting to one per 10s.

## Limitations

- Reading needs no token; writing requires one, and that account must be allowed to post in the public repo.
- Anonymous reads use the public GitHub API, rate-limited to 60 requests/hour per IP; the panel caches the list for 45s and a thread for 30s, so normal browsing stays far below that.
- Images require a public asset repo (GitHub has no Discussion image-upload API).
- Saves do not follow your account or sync across devices.
- Web only (DSH desktop/web UI), no CLI.
- Requires DSH `>= 0.2.0-rc.2`; older versions lack `connection.fetch.register` and the `main` slot.

## Version & author

- Version: 0.1.0 (in development, not yet listed on the plugin marketplace)
- Author: 困困 <tg@sad1881>, MIT License

### AIGC note

Code and docs were produced with AI assistance: structure, implementation and copy started as AI drafts, then were reviewed, edited and verified by the author against a real DSH instance (posting, Markdown rendering, image insertion, comments, likes, saves) before publishing. AI involvement does not mean zero defects — please report issues in [Issues](https://github.com/KunKun24/dsh-forum/issues).
