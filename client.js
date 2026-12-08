/**
 * Browser half of dsh-forum.
 *
 * Everything talks to the host under /api/dsh-forum/*. The token never leaves
 * the host: this file only ever learns whether one exists.
 */
window.__ModuleLoader__.load({
  id: 'dsh-forum',
  factory: (require) => {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useRef, useCallback } = React;

    // Sponsor logo, inlined so the panel never depends on a third-party host.
    const FOOT_COLOR = { color: 'var(--dsw-alias-label-secondary, #6b6b6b)' };
    const SPONSOR_LOGO =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAYUAAAA8CAMAAAC+T1ZzAAAAFVBMVEXQ0NCfn59fX1/8/Pzo6OgtLS0BAQHf0Nk2AAAHWElEQVR42s1ci5qzKgwEG/f9H/moFYsyJJMI/3d0t9ttNSSZ3LhISjkv5Vzy7VzqDx8vxJk+v0Mk7fSW9Xuu66Kfe9tZ5Ly5EKmZuViR63v2ECRvPqjk/PyGJy75STeztybZdTLjqFA4INg/+zvP3zt4fi/ZsNhpSCUm4jUFQOix2yrDgUJLdknkrUnyJvWE4+JfNhtZY21scuRayZBVWtRL5AWye/C6hKkLILsuwoGYNtOYAULhfg9Fr2CuccAWQ/v9KTGS9wvCGxSgmKwrbSJC23gLwuUJr11t8+tLlLQgUX3OoDlUgwIdVDpykrylEYrqCbW76QDaBVLBrG5+73GFBbZw8tuwy6LQM+VM3Z+QBbw9iiNueXAQvaS51uqJSWrggBGJwbhryVxMShqQwaNY1mcQCAcMms05YlJSE3w0LyjhZGFMJBlEQiDIYBD+Ks/GCZqNSZ3EcvVImq+piCKaGTN10pmVBtZJ6wwQqqChlDgxm63yStAXVCtmYtLZSBrmDFejg8OcTpdMota9QRRU7TE9v29EGheTlET3lnIqKT8ck5KV22MoWPZm0zgj0iilreP6CQ3p5cIXkF6IgQxcstV1bqC/IHY4t+Pl1ciYAHJV9uNCXCVMiUnBToOYsQz5gh1OTFFNGH48DDDeX0EJ7fUYoDuOvBjHqnVwJTZYQPQ1Ir02xnwtLKvMlM8x5fK6HOPP+79An7crr9erLSDwMUSaJImk7dhfj/fHefu7/+xjsH1F20bN2uzDhQJ5gQq9lolUjRzaAUdrIFu0xFf2pbkNBxEHHARctE6DKSkK348+VQAFLvQa4+/PRqT6W35bsyzDLp/fPEzdirSsrfnWeSGCOOgK7eFDFBhUgswt/uzMplOdDlGIAZ8zsg0Ir47Zkl+7rWUWKv5OA3WH2xcEh14lmsZQQH0JK+c3EnumrKojt2AWrpI3JlFj4sgXVM5R7bsk9KnKHNM19KLQwOYbe9YIXaLApKiojOvqeX1BsLo7zL1DYXFGpKYbQ40rQu4eUlZwJqsH9lAXihxiX6ajkDtUccfyHQogL+gZ/6m7WDyCeOqzn72W8MWt7D5fwGHx8EdnwAz5gq5WaVEIgtBKU2kuOdyeVYqvRpJuFvbGpKAvuK53r5LoC1rbb6JzYGfk6QMiEnNVuVjTNJzI6AZMqlJtZXWhEA5IraS1lvnZT/rCBi7NF2B9lLVvuzFkQnZuDOoFCiqiQtobHPDoOE3PtoHmjF6BJyZNiEhP33mRFlRfYGMSC5YTBUvLZFlGo+DNzuOSc4vCXQym9Ol08CjWlYjUr4+udvmY9C98IZ6cYUTSZmWAmSc6Hnl8AVv6Qw/0ErYJfeeRvtAkuWyr+DFl4InPdI2EqcqTGtv0jOw80RfuEUmIgQxXrUL7AopH7QgB7YahMdV/lxfMqlcMJcO6vbvIiM0LaK5ibaliGwHq+J/XSDYKeg509mFZX2Cp4pmldplYsEbyXB8fRrIqVVPPnjrFgYJZH/2u5GISMb/w1hf+guPaSC1Ag5qgnpodX49Q8FDluu0z5heGjiM9LQ40h+y9v/5Wm7eBecHlfZ/QxbGItKjXt3MzYRAaUjD49gS1BhlsFIB2xa6Ob9wx8yBBX3DNL8RDUjOkisN0Ry1w0ZzqmBQKMAIqg37EqPqMubY0bK6NmzrtzLZ0QpWnyEYoeKNcghNyd7Iz1mC0NwSdAawi6CgPCupeCsE8v+Csunp33DUywxfaSu7s0TixaK2oOzIMBbVtsEXB8gWxVdoQtbvvM2okYFJHo04QQJ+9WxWQi2xtxgEKovL0RwzRwAdf6ptsFMS/KgwpxVuuosdDlU4vBYNZrJm+4F4G9b0LOlA9eUsoJLvbhetU97XC56LL40fk8z2Pn/Lp+V9Gbqw0S61UNNOThQIcPyKSnlUnzZj97zW7AcEeS3+XhI7+CGew+y3GaF74OV/rxhnjSNqjQfs+I/vr3/l3rd+vf9e36DBGci0YiPEsYwQjFo8gvHeEp6wW/gx+wBOYZXuYS9iJzKRHJH7WpiXcA1BYFNx95w50b1EIlASu+y0UXu07oC8lDI4jMQ+RjYUhENSxxG4UtNX6/Ki9unI/ONdGNTsSBgZ4NSZxj48rvhB7jEvnroA4Ky98LNv0ghBjtJHXyfKv3df7oGgEpvSdC/rDvIEKgWoU5CKHUiO5nwzh1HEu8SaE884vKEIFQeB2GerHJHazqX5ESvH6SOXua1+zaqRTqhGVkmcLwU57LIVudg4+Yk1wdxCZMqZaZJIRm4XxOzF+ermI9d1uXhBidDrK3T43MTE7l7tf4bA/Wu0R9t02k72I9KK/djt65eqM5xcet383U40gsJbNZj2gu6d2LBTkfX2kcbezR+WF5bnzr5OBa1fb25avnfflk327DPeOtYfZPk82tx9aqu67drX9fnzuiFyY5aki7mpqNgryVeLjdO2l8O187ptbeA5fIKqaSzWnOfm4vUl57SqR0kEp3b6JsvejcNA81PkfvZN2vpRCF34AAAAASUVORK5CYII=';
    const NS = 'dsh-forum';
    const STYLE_ID = 'dsh-forum-style';

    const COPY = {
      zh: {
        name: '社区',
        title: '社区',
        subtitle: '内容来自 deepseek-ai/deepseek-harness 的 Discussions。所有人发的帖子都在这里，公开可见。',
        latest: '最新',
        questions: '提问',
        post: '发帖',
        ask: '提问',
        refresh: '刷新',
        loading: '正在加载…',
        empty: '这里还没有内容。',
        emptySearch: '没有找到匹配的帖子，换个关键词试试。',
        searchPlaceholder: '搜索标题或正文',
        searchGo: '搜索',
        clear: '清除',
        prevPage: '上一页',
        nextPage: '下一页',
        pageOf: '第 {n} 页',
        pageOfTotal: '第 {n} / {m} 页',
        totalPosts: '共 {t} 条',
        hasMore: '还有更多',
        lastPage: '已到末页',
        back: '返回列表',
        comments: '评论',
        comment: '写下你的评论，支持 Markdown',
        reply: '回复',
        send: '发布',
        sending: '发布中…',
        cancel: '取消',
        close: '关闭',
        upvote: '点赞',
        fav: '收藏',
        faved: '已收藏',
        openGithub: '在 GitHub 打开',
        settings: '设置',
        tokenTitle: 'GitHub 令牌',
        tokenIntro: '浏览是公开的；发帖、评论、点赞需要用你自己的 GitHub 令牌。令牌只存在这台机器上。',
        tokenPlaceholder: 'ghp_… 或 github_pat_…',
        save: '保存并校验',
        saving: '校验中…',
        remove: '移除令牌',
        howto: '如何获取（30 秒）',
        step1: '经典令牌：github.com/settings/tokens → Generate new token (classic) → 勾选 public_repo。',
        step2: '细粒度令牌：Fine-grained tokens → 选择仓库 deepseek-ai/deepseek-harness → Repository permissions 里给 Discussions 读写、Metadata 只读。',
        step3: '把令牌粘到上面的输入框，点「保存并校验」，看到 @你的用户名 就成功了。',
        gateTitle: '发帖需要 GitHub 令牌',
        gateBody: '令牌只存在这台机器上，插件作者看不到，也不会传给第三方。',
        gateHowto: '如何获取（30 秒）',
        gatePaste: '去设置里粘贴令牌',
        writeTitle: '标题（5–200 字）',
        writeBody: '正文（10–20000 字，支持 Markdown）',
        backToFeed: '返回列表',
        postTitle: '发新帖',
        askTitle: '提个问题',
        preview: '预览',
        previewEmpty: '还没有内容，切回编辑写点什么。',
        mdBold: '粗体',
        mdItalic: '斜体',
        mdCode: '行内代码',
        mdBlock: '代码块',
        mdQuote: '引用',
        mdList: '列表',
        mdLink: '链接',
        mdImage: '图片链接',
        mdImagePrompt: '粘贴图片地址（https://…）；想上传本地图片，用右边的「上传图片」。',
        upload: '上传图片',
        uploading: '上传中…',
        uploaded: '图片已上传并插入正文。',
        draftRestored: '已恢复上次没发完的草稿。',
        draftSaved: '草稿已自动保存到本机。',
        draftCleared: '草稿已清空。',
        pasteUploading: '正在上传粘贴的图片…',
        uploadHint: '上传到资产仓库后插入正文',
        uploadTarget: '本地图片会公开提交到仓库：',
        uploadUnset: '还没设置资产仓库：到设置里填一个你有写权限的公开仓库，才能上传本地图片（也可以直接贴图片链接）。',
        publish: '发布',
        formTitle: '发一个帖',
        publicNote: '发布后所有人可见，作者是你的 GitHub 账号。',
        noToken: '还没有配置令牌，只能浏览。',
        loginAs: '当前',
        session: '已连接',
        err_auth_invalid: '令牌无效或已被撤销。',
        err_auth_required: '这一步需要先配置 GitHub 令牌。',
        err_scope: '令牌权限不够：需要 public_repo，或细粒度令牌的 Discussions 读写权限。',
        err_rate_limited: 'GitHub 限流了，稍后再试；期间仍能看已缓存的内容。',
        err_not_found: '这条讨论已被删除。',
        err_locked: '这条讨论已锁定，不能再评论。',
        err_no_discussions: '目标仓库没有开启 Discussions，暂时发不了帖。',
        err_category: '这个仓库没有可用的分类，已改用默认分类。',
        err_validation: '内容被 GitHub 拒绝了：可能太短或触发了反垃圾。',
        err_throttled: '发得太快了，等几秒再试。',
        err_upstream: 'GitHub 暂时不可用，稍后重试。',
        err_network: '连不上 GitHub，检查网络或代理后重试。',
        err_unknown: '操作失败了，稍后重试。',
        saved: '收藏',
        repoLink: 'dsh-forum 仓库',
        sponsor: '赞助',
        sponsorName: '拓维网络信息安全',
        emptyFav: '还没有收藏。在列表或单帖里点书签图标，就会收到这里。',
        favNote: '收藏只保存在这台机器上（~/.dsh/dsh-forum/favorites.json），换设备看不到，其他人也看不到。',
        updated: '更新于',
        minutesAgo: '分钟前',
        justNow: '刚刚',
        assetsLabel: '图片仓库（可选）',
        assetsPlaceholder: 'owner/repo，例如 your-name/dsh-forum-assets',
        assetsHint: '填一个你有的公开仓库，上传图片时会以你的账号提交到它的 forum/ 目录。留空则只能用图片 URL。',
        assetsSaved: '图片仓库已保存。',
      },
      en: {
        name: 'Community',
        title: 'Community',
        subtitle: 'Content comes from the deepseek-ai/deepseek-harness Discussions. Everything anyone posts shows up here, publicly.',
        latest: 'Latest',
        questions: 'Questions',
        post: 'New post',
        ask: 'Ask',
        refresh: 'Refresh',
        loading: 'Loading…',
        empty: 'Nothing here yet.',
        emptySearch: 'No matching posts. Try another keyword.',
        searchPlaceholder: 'Search titles and posts',
        searchGo: 'Search',
        clear: 'Clear',
        prevPage: 'Previous',
        nextPage: 'Next',
        pageOf: 'Page {n}',
        pageOfTotal: 'Page {n} of {m}',
        totalPosts: '{t} posts',
        hasMore: 'More available',
        lastPage: 'End of list',
        back: 'Back to list',
        comments: 'Comments',
        comment: 'Write a comment, Markdown supported',
        reply: 'Reply',
        send: 'Post',
        sending: 'Posting…',
        cancel: 'Cancel',
        close: 'Close',
        upvote: 'Upvote',
        fav: 'Save',
        faved: 'Saved',
        openGithub: 'Open on GitHub',
        settings: 'Settings',
        tokenTitle: 'GitHub token',
        tokenIntro: 'Reading is public. Posting, commenting and upvoting use your own GitHub token, stored only on this machine.',
        tokenPlaceholder: 'ghp_… or github_pat_…',
        save: 'Save and verify',
        saving: 'Verifying…',
        remove: 'Remove token',
        howto: 'How to get one (30 seconds)',
        step1: 'Classic: github.com/settings/tokens → Generate new token (classic) → check public_repo.',
        step2: 'Fine-grained: select the deepseek-ai/deepseek-harness repository → Discussions: read and write, Metadata: read.',
        step3: 'Paste it above, press Save and verify, and check that your @login appears.',
        gateTitle: 'A GitHub token is needed to post',
        gateBody: 'The token stays on this machine. The plugin author cannot see it.',
        gateHowto: 'How to get one',
        gatePaste: 'Paste a token in settings',
        writeTitle: 'Title (5–200 characters)',
        writeBody: 'Body (10–20000 characters, Markdown supported)',
        backToFeed: 'Back to list',
        postTitle: 'New post',
        askTitle: 'Ask a question',
        preview: 'Preview',
        previewEmpty: 'Nothing to preview yet. Switch back and write something.',
        mdBold: 'Bold',
        mdItalic: 'Italic',
        mdCode: 'Inline code',
        mdBlock: 'Code block',
        mdQuote: 'Quote',
        mdList: 'List',
        mdLink: 'Link',
        mdImage: 'Image URL',
        mdImagePrompt: 'Paste an image URL (https://…). To upload a local image, use “Upload image”.',
        upload: 'Upload image',
        uploading: 'Uploading…',
        uploaded: 'Image uploaded and inserted.',
        draftRestored: 'Restored your unsent draft.',
        draftSaved: 'Draft saved on this device.',
        draftCleared: 'Draft cleared.',
        pasteUploading: 'Uploading the pasted image...',
        uploadHint: 'Upload to the assets repo, then insert',
        uploadTarget: 'Local images are committed publicly to: ',
        uploadUnset: 'No assets repo yet: set a public repo you can write to in Settings to upload local images (you can still paste image URLs).',
        publish: 'Publish',
        formTitle: 'New post',
        publicNote: 'Public once published; the author is your GitHub account.',
        noToken: 'No token yet — browsing only.',
        loginAs: 'Signed in as',
        session: 'Connected',
        err_auth_invalid: 'The token is invalid or was revoked.',
        err_auth_required: 'Configure a GitHub token first.',
        err_scope: 'The token lacks permission: needs public_repo, or Discussions read/write on fine-grained tokens.',
        err_rate_limited: 'GitHub is rate limiting. Try again later; cached content still works.',
        err_not_found: 'That discussion was deleted.',
        err_locked: 'That discussion is locked.',
        err_no_discussions: 'The target repository has Discussions disabled.',
        err_category: 'No usable category in that repository.',
        err_validation: 'GitHub rejected the content: too short, or caught by spam filters.',
        err_throttled: 'Too fast — wait a few seconds.',
        err_upstream: 'GitHub is unavailable right now.',
        err_network: 'Cannot reach GitHub. Check your network or proxy.',
        err_unknown: 'That did not work. Try again.',
        saved: 'Saved',
        repoLink: 'dsh-forum repo',
        sponsor: 'Sponsored by',
        sponsorName: 'Tuowei Network Security',
        emptyFav: 'Nothing saved yet. Tap the bookmark on any post to keep it here.',
        favNote: 'Saves live on this machine only (~/.dsh/dsh-forum/favorites.json). Not synced, not visible to others.',
        updated: 'updated',
        minutesAgo: 'min ago',
        justNow: 'just now',
        assetsLabel: 'Image repo (optional)',
        assetsPlaceholder: 'owner/repo, e.g. your-name/dsh-forum-assets',
        assetsHint: 'A public repo you own. Uploaded images are committed to its forum/ folder with your account. Leave empty to use image URLs only.',
        assetsSaved: 'Image repo saved.',
      },
    };

    const copy = () => COPY.zh;

    /* ------------------------------------------------------------- helpers */

    function api(path, { method = 'GET', body } = {}) {
      const init = {
        method,
        credentials: 'same-origin',
        headers: { accept: 'application/json' },
      };
      if (body !== undefined) {
        init.headers['content-type'] = 'application/json';
        init.headers['x-dsh-forum'] = '1';
        init.body = JSON.stringify(body);
      }
      return fetch(path, init).then(async (response) => {
        let data = null;
        try {
          data = await response.json();
        } catch {
          data = null;
        }
        if (!data) return { ok: false, error: response.status === 401 ? 'auth_required' : 'unknown' };
        return data;
      });
    }

    function messageFor(code) {
      const table = copy();
      return table[`err_${code}`] || table.err_unknown;
    }

    function relative(iso) {
      if (!iso) return '';
      const then = new Date(iso).getTime();
      if (!Number.isFinite(then)) return '';
      const minutes = Math.floor((Date.now() - then) / 60000);
      const table = copy();
      if (minutes < 1) return table.justNow;
      if (minutes < 60) return `${minutes} ${table.minutesAgo}`;
      if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}h`;
      if (minutes < 60 * 24 * 30) return `${Math.floor(minutes / 60 / 24)}d`;
      return new Date(iso).toISOString().slice(0, 10);
    }

    /* ------------------------------------------------------------ markdown */

    const safeUrl = (raw, allowImage) => {
      const url = String(raw || '').trim();
      if (!url) return '';
      if (/^https?:\/\//i.test(url)) return url;
      if (/^mailto:/i.test(url) && !allowImage) return url;
      if (allowImage && /^data:image\/(png|jpe?g|gif|webp);base64,/i.test(url)) return url;
      return '';
    };

    const INLINE_RE =
      /(`[^`\n]+`)|(\*\*[^*\n]+\*\*)|(\*[^*\n]+\*)|(~~[^~\n]+~~)|(!\[[^\]]*\]\([^)\s]+\))|(\[[^\]]+\]\([^)\s]+\))|(https?:\/\/[^\s<>()]+)/;

    function inlineNodes(text, keyBase) {
      const source = String(text ?? '');
      const out = [];
      let rest = source;
      let guard = 0;
      while (rest.length && guard < 500) {
        guard += 1;
        const match = INLINE_RE.exec(rest);
        if (!match) {
          out.push(rest);
          break;
        }
        if (match.index > 0) out.push(rest.slice(0, match.index));
        const token = match[0];
        const key = `${keyBase}:${out.length}`;
        if (token.startsWith('`')) {
          out.push(h('code', { key, className: 'df-mdcode' }, token.slice(1, -1)));
        } else if (token.startsWith('**')) {
          out.push(h('strong', { key }, inlineNodes(token.slice(2, -2), key)));
        } else if (token.startsWith('*')) {
          out.push(h('em', { key }, inlineNodes(token.slice(1, -1), key)));
        } else if (token.startsWith('~~')) {
          out.push(h('del', { key }, inlineNodes(token.slice(2, -2), key)));
        } else if (token.startsWith('![')) {
          const mm = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(token);
          const src = mm ? safeUrl(mm[2], true) : '';
          out.push(
            src
              ? h(
                  'a',
                  { key, href: src, target: '_blank', rel: 'noreferrer', className: 'df-mdimgwrap' },
                  h('img', { className: 'df-mdimg', src, alt: mm[1] || '', loading: 'lazy' }),
                )
              : token,
          );
        } else if (token.startsWith('[')) {
          const mm = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(token);
          const href = mm ? safeUrl(mm[2], false) : '';
          out.push(
            href
              ? h('a', { key, href, target: '_blank', rel: 'noreferrer', className: 'df-link' }, mm[1])
              : token,
          );
        } else {
          out.push(h('a', { key, href: token, target: '_blank', rel: 'noreferrer', className: 'df-link' }, token));
        }
        rest = rest.slice(match.index + token.length);
      }
      return out;
    }

    function markdownBlocks(text) {
      const lines = String(text || '').replace(/\r\n/g, '\n').split('\n');
      const blocks = [];
      let i = 0;
      const isBreak = (line) =>
        !line.trim() ||
        /^```/.test(line) ||
        /^#{1,6}\s+/.test(line) ||
        /^>\s?/.test(line) ||
        /^\s*([-*+]|\d+\.)\s+/.test(line) ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(line.trim());
      while (i < lines.length) {
        const line = lines[i];
        if (!line.trim()) {
          i += 1;
          continue;
        }
        const fence = /^```([\w+-]*)\s*$/.exec(line);
        if (fence) {
          i += 1;
          const buf = [];
          while (i < lines.length && !/^```\s*$/.test(lines[i])) {
            buf.push(lines[i]);
            i += 1;
          }
          i += 1;
          blocks.push({ type: 'code', lang: fence[1] || '', text: buf.join('\n') });
          continue;
        }
        const heading = /^(#{1,6})\s+(.*)$/.exec(line);
        if (heading) {
          blocks.push({ type: 'heading', level: heading[1].length, text: heading[2] });
          i += 1;
          continue;
        }
        if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) {
          blocks.push({ type: 'hr' });
          i += 1;
          continue;
        }
        if (/^>\s?/.test(line)) {
          const buf = [];
          while (i < lines.length && /^>\s?/.test(lines[i])) {
            buf.push(lines[i].replace(/^>\s?/, ''));
            i += 1;
          }
          blocks.push({ type: 'quote', text: buf.join('\n') });
          continue;
        }
        if (/^\s*([-*+]|\d+\.)\s+/.test(line)) {
          const ordered = /^\s*\d+\./.test(line);
          const items = [];
          while (i < lines.length && /^\s*([-*+]|\d+\.)\s+/.test(lines[i])) {
            items.push(lines[i].replace(/^\s*([-*+]|\d+\.)\s+/, ''));
            i += 1;
          }
          blocks.push({ type: 'list', ordered, items });
          continue;
        }
        const para = [];
        while (i < lines.length && !isBreak(lines[i])) {
          para.push(lines[i]);
          i += 1;
        }
        blocks.push({ type: 'p', text: para.join('\n') });
      }
      return blocks;
    }

    function Markdown({ text, className }) {
      const blocks = markdownBlocks(text);
      return h(
        'div',
        { className: `df-bodytext ${className || ''}`.trim() },
        blocks.map((block, index) => {
          const key = `md${index}`;
          if (block.type === 'code') {
            return h(
              'pre',
              { key, className: 'df-mdpre' },
              h('code', { className: 'df-mdcodeblock' }, block.text),
            );
          }
          if (block.type === 'heading') {
            const tag = `h${Math.min(6, block.level + 1)}`;
            return h(tag, { key, className: 'df-mdh', 'data-level': String(block.level ?? 2) }, inlineNodes(block.text, key));
          }
          if (block.type === 'hr') return h('hr', { key, className: 'df-mdhr' });
          if (block.type === 'quote') {
            return h('blockquote', { key, className: 'df-mdquote' }, inlineNodes(block.text, key));
          }
          if (block.type === 'list') {
            return block.ordered
              ? h('ol', { key, className: 'df-mdlist' }, block.items.map((it, j) => h('li', { key: j }, inlineNodes(it, `${key}:${j}`))))
              : h('ul', { key, className: 'df-mdlist' }, block.items.map((it, j) => h('li', { key: j }, inlineNodes(it, `${key}:${j}`))));
          }
          return h('p', { key }, inlineNodes(block.text, key));
        }),
      );
    }

    function BodyText({ text }) {
      return h(Markdown, { text });
    }

    /* --------------------------------------------------------------- icons */

    const sizeOf = (value) =>
      typeof value === 'number' && Number.isFinite(value)
        ? value
        : Number.isFinite(value?.size)
        ? value.size
        : 16;

    const svg = (children, size = 16) => {
      const px = sizeOf(size);
      return h(
        'svg',
        {
          width: px,
          height: px,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.5,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
        },
        children,
      );
    };

    const IconChat = (size) =>
      svg([h('path', { key: 'a', d: 'M4 5h11v9H8l-4 3V5Z' }), h('path', { key: 'b', d: 'M19 9h1v9l-3-2h-6' })], size);
    const IconRefresh = (size) =>
      svg(
        [
          h('path', { key: 'a', d: 'M20 11a8 8 0 1 0-2.3 5.7' }),
          h('path', { key: 'b', d: 'M20 5v6h-6' }),
        ],
        size,
      );
    const IconSettings = (size) =>
      svg(
        [
          h('circle', { key: 'a', cx: 12, cy: 12, r: 3 }),
          h('path', {
            key: 'b',
            d: 'M12 3v2m0 14v2M4.2 7.5l1.7 1m12.2 7l1.7 1M4.2 16.5l1.7-1m12.2-7l1.7-1',
          }),
        ],
        size,
      );
    const IconUp = (size) =>
      svg([h('path', { key: 'a', d: 'M12 19V5' }), h('path', { key: 'b', d: 'M6 11l6-6 6 6' })], size);
    const IconBookmark = (size, filled) =>
      svg(
        [
          h('path', {
            key: 'a',
            d: 'M7 4h10v16l-5-3.5L7 20V4Z',
            fill: filled ? 'currentColor' : 'none',
          }),
        ],
        size,
      );
    const IconSearch = (size) =>
      svg(
        [
          h('circle', { key: 'a', cx: 10.5, cy: 10.5, r: 5.5 }),
          h('path', { key: 'b', d: 'M15 15l4 4' }),
        ],
        size,
      );
    const IconBack = (size) =>
      svg([h('path', { key: 'a', d: 'M14 6l-6 6 6 6' })], size);
    const IconCode = (size) =>
      svg(
        [
          h('path', { key: 'a', d: 'M9 7l-5 5 5 5' }),
          h('path', { key: 'b', d: 'M15 7l5 5-5 5' }),
        ],
        size,
      );
    const IconHeart = (size) =>
      svg(
        [
          h('path', {
            key: 'a',
            d: 'M12 20s-7-4.35-7-9a4 4 0 0 1 7-2.65A4 4 0 0 1 19 11c0 4.65-7 9-7 9Z',
          }),
        ],
        size,
      );
    const IconExternal = (size) =>
      svg(
        [
          h('path', { key: 'a', d: 'M14 5h5v5' }),
          h('path', { key: 'b', d: 'M19 5l-8 8' }),
          h('path', { key: 'c', d: 'M18 14v5H5V6h5' }),
        ],
        size,
      );

    /* -------------------------------------------------------------- styles */

    function renderStyle() {
      if (typeof document === 'undefined') return;
      let style = document.getElementById(STYLE_ID);
      if (!style) {
        style = document.createElement('style');
        style.id = STYLE_ID;
        document.head.appendChild(style);
      }
      style.textContent = `
[data-forum-root] { height: 100%; max-height: 100%; overflow-y: auto; overflow-x: hidden;
  overscroll-behavior: contain; -webkit-overflow-scrolling: touch; }
.df-wrap { display: flex; flex-direction: column; gap: 18px; width: 100%; max-width: 880px;
  margin: 0 auto; padding: 28px 28px 96px; box-sizing: border-box;
  color: var(--dsw-alias-label-primary, #111); }
.df-headwrap { display: flex; flex-direction: column; gap: 12px; padding-bottom: 4px; }
@media (max-width: 900px) { .df-wrap { max-width: 100%; padding: 24px 22px 88px; } }

[data-forum-root] { height: 100%; max-height: 100%; overflow-y: auto; overflow-x: hidden;
  overscroll-behavior: contain; -webkit-overflow-scrolling: touch; }
.df-head { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; }
.df-h1 { font-size: 20px; font-weight: 600; margin: 0; letter-spacing: -.01em; }
.df-sub { font-size: 12px; color: var(--dsw-alias-label-tertiary, #8a8a8a); line-height: 1.6; }
.df-bar { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.df-tab { height: 30px; padding: 0 12px; border-radius: 999px; border: 1px solid transparent;
  background: transparent; color: var(--dsw-alias-label-secondary, #555); font-size: 13px; cursor: pointer; }
.df-tab[data-on="1"] { border-color: color-mix(in srgb, currentColor 18%, transparent);
  color: var(--dsw-alias-label-primary, #111); background: color-mix(in srgb, currentColor 5%, transparent); }
.df-spacer { flex: 1 1 auto; }
.df-btn { height: 30px; padding: 0 12px; display: inline-flex; align-items: center; gap: 6px;
  border-radius: 999px; border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  background: transparent; color: inherit; font-size: 13px; cursor: pointer; }
.df-btn:hover { background: color-mix(in srgb, currentColor 6%, transparent); }
.df-btn[disabled] { opacity: .45; cursor: default; }
.df-btn[data-primary="1"] { background: var(--dsw-alias-label-primary, #111);
  color: var(--dsw-alias-bg-base, #fff); border-color: transparent; }
.df-btn[data-primary="1"]:hover { opacity: .88; }
.df-list { display: flex; flex-direction: column; margin-top: 10px; border-top: 1px solid color-mix(in srgb, currentColor 10%, transparent); }
.df-row { display: flex; gap: 14px; align-items: flex-start; padding: 18px 8px; border-bottom: 1px solid color-mix(in srgb, currentColor 10%, transparent); cursor: pointer; }
.df-row:hover { background: color-mix(in srgb, currentColor 4%, transparent); }
.df-rowmain { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.df-rowtitle { font-size: 14.5px; font-weight: 550; line-height: 1.45; }
.df-meta { font-size: 12px; color: var(--dsw-alias-label-tertiary, #8a8a8a); display: flex; gap: 8px; flex-wrap: wrap; }
.df-chip { font-size: 11px; padding: 1px 7px; border-radius: 999px; border: 1px solid color-mix(in srgb, currentColor 22%, transparent); }
.df-side { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
.df-stat { display: inline-flex; align-items: center; gap: 3px; font-size: 12px; color: var(--dsw-alias-label-tertiary, #8a8a8a); }
.df-iconbtn { width: 30px; height: 30px; display: inline-flex; align-items: center; justify-content: center;
  border-radius: 8px; border: 1px solid transparent; background: transparent; color: var(--dsw-alias-label-tertiary, #8a8a8a); cursor: pointer; }
.df-iconbtn:hover { border-color: color-mix(in srgb, currentColor 18%, transparent); color: var(--dsw-alias-label-primary, #111); }
.df-iconbtn[data-on="1"] { color: var(--dsw-alias-label-primary, #111); }
.df-card { border: 1px solid color-mix(in srgb, currentColor 12%, transparent); border-radius: 14px; padding: 18px; display: flex; flex-direction: column; gap: 12px; }
.df-posttitle { font-size: 19px; font-weight: 600; line-height: 1.4; margin: 0; }
.df-bodytext { font-size: 14px; line-height: 1.75; color: var(--dsw-alias-label-primary, #111); }
.df-bodytext p { margin: 0 0 10px; white-space: pre-wrap; word-break: break-word; }
.df-link { color: inherit; text-decoration: underline; text-underline-offset: 2px; }
.df-cmts { display: flex; flex-direction: column; gap: 2px; margin-top: 8px; }
.df-cmt { display: flex; gap: 10px; padding: 14px 8px; border-top: 1px solid color-mix(in srgb, currentColor 8%, transparent); }
.df-cmt[data-depth="1"] { margin-left: 26px; }
.df-cmt[data-depth="2"] { margin-left: 52px; }
.df-avatar { width: 22px; height: 22px; border-radius: 50%; flex-shrink: 0;
  border: 1px solid color-mix(in srgb, currentColor 20%, transparent);
  display: flex; align-items: center; justify-content: center; font-size: 10px; text-transform: uppercase; }
.df-cmtmain { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.df-cmtbody { font-size: 13.5px; line-height: 1.7; white-space: pre-wrap; word-break: break-word; }
.df-replybtn { align-self: flex-start; font-size: 12px; color: var(--dsw-alias-label-tertiary, #8a8a8a);
  background: none; border: 0; padding: 0; cursor: pointer; }
.df-replybtn:hover { color: var(--dsw-alias-label-primary, #111); text-decoration: underline; }
.df-form { display: flex; flex-direction: column; gap: 10px; margin-top: 6px; }
.df-input, .df-textarea { width: 100%; box-sizing: border-box; font: inherit; font-size: 13.5px;
  padding: 9px 11px; border-radius: 10px; color: inherit; background: transparent;
  border: 1px solid color-mix(in srgb, currentColor 20%, transparent); outline: none; }
.df-input:focus, .df-textarea:focus { border-color: color-mix(in srgb, currentColor 45%, transparent); }
.df-textarea { min-height: 96px; resize: vertical; line-height: 1.6; }
.df-fieldlabel { font-size: 12px; font-weight: 600; margin-top: 4px; }
.df-hint { font-size: 12px; color: var(--dsw-alias-label-tertiary, #8a8a8a); line-height: 1.6; }
.df-err { font-size: 12.5px; color: #d33; line-height: 1.6; }
.df-gate { border: 1px dashed color-mix(in srgb, currentColor 25%, transparent); border-radius: 14px; padding: 18px; display: flex; flex-direction: column; gap: 8px; }
.df-gatetitle { font-size: 14px; font-weight: 600; }
.df-steps { margin: 0; padding-left: 18px; font-size: 12.5px; line-height: 1.8; color: var(--dsw-alias-label-secondary, #555); }
.df-skel { height: 54px; border-bottom: 1px solid color-mix(in srgb, currentColor 8%, transparent);
  background: linear-gradient(90deg, color-mix(in srgb, currentColor 5%, transparent), transparent); border-radius: 6px; }
/* markdown */
.df-mdh { font-size: 15.5px; font-weight: 600; line-height: 1.45; margin: 16px 0 6px; color: var(--dsw-alias-label-primary, #111); }
.df-mdh[data-level="2"] { font-size: 16.5px; }
.df-mdh[data-level="1"] { font-size: 18px; }
.df-mdh:first-child { margin-top: 0; }
.df-mdcode { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.9em;
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #111) 7%, transparent);
  padding: 1px 5px; border-radius: 5px; }
.df-mdpre { margin: 10px 0; padding: 12px 14px; border-radius: 10px; overflow-x: auto;
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #111) 6%, transparent); }
.df-mdcodeblock { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12.5px; line-height: 1.6; white-space: pre; }
.df-mdquote { margin: 10px 0; padding: 2px 0 2px 12px; border-left: 3px solid color-mix(in srgb, var(--dsw-alias-label-primary, #111) 22%, transparent);
  color: var(--dsw-alias-label-secondary, #555); }
.df-mdlist { margin: 8px 0 8px 20px; padding: 0; }
.df-mdlist li { margin: 2px 0; }
.df-mdhr { border: 0; border-top: 1px solid color-mix(in srgb, var(--dsw-alias-label-primary, #111) 12%, transparent); margin: 16px 0; }
.df-mdimgwrap { display: block; margin: 10px 0; }
.df-mdimg { display: block; max-width: 100%; height: auto; border-radius: 10px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-label-primary, #111) 10%, transparent); }
.df-bodytight p { margin: 0 0 6px; }
.df-bodytight p:last-child { margin-bottom: 0; }

/* compose view */
.df-compose { display: flex; flex-direction: column; gap: 10px; }
.df-composeTitle { font-size: 20px; font-weight: 600; letter-spacing: -0.01em; }
.df-inputTitle { font-size: 16px; padding: 12px 14px; }
.df-editor { border: 1px solid color-mix(in srgb, var(--dsw-alias-label-primary, #111) 14%, transparent);
  border-radius: 12px; overflow: hidden; display: flex; flex-direction: column;
  background: var(--dsw-alias-bg-base, #fff); }
.df-toolbar { display: flex; flex-wrap: wrap; gap: 4px; padding: 8px; border-bottom: 1px solid color-mix(in srgb, var(--dsw-alias-label-primary, #111) 8%, transparent); }
.df-tool { height: 28px; min-width: 28px; padding: 0 8px; border-radius: 8px; cursor: pointer;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-label-primary, #111) 12%, transparent);
  background: transparent; color: var(--dsw-alias-label-primary, #111); font-size: 12px; }
.df-tool:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-label-primary, #111) 6%, transparent); }
.df-tool:disabled { opacity: 0.5; cursor: default; }
.df-textareaBig { min-height: 320px; border: 0 !important; border-radius: 0 !important; background: transparent !important; }
.df-preview { border: 1px dashed color-mix(in srgb, var(--dsw-alias-label-primary, #111) 18%, transparent);
  border-radius: 12px; padding: 14px 16px; min-height: 220px; }
.df-previewTitle { font-size: 17px; font-weight: 600; margin-bottom: 8px; }

.df-searchbar { display: flex; align-items: center; gap: 8px; margin: 2px 0 10px; }
.df-searchwrap { display: flex; align-items: center; gap: 8px; flex: 1; min-width: 0;
  height: 34px; padding: 0 10px; border-radius: 10px;
  border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
  color: var(--dsw-alias-label-tertiary, #9a9a9a); }
.df-searchwrap:focus-within { border-color: color-mix(in srgb, currentColor 34%, transparent); }
.df-search { flex: 1; min-width: 0; border: 0; background: transparent; outline: none;
  font: inherit; font-size: 13px; color: var(--dsw-alias-label-primary, #111); }
.df-search::-webkit-search-cancel-button { display: none; }
.df-btnghost { background: transparent; color: var(--dsw-alias-label-secondary, #6b6b6b);
  border-color: color-mix(in srgb, currentColor 16%, transparent); }
.df-btnghost:hover:not(:disabled) { color: var(--dsw-alias-label-primary, #111); }
.df-pager { display: flex; align-items: center; justify-content: center; gap: 12px; padding: 18px 0 4px; }
.df-pageinfo { font-size: 12px; color: var(--dsw-alias-label-secondary, #6b6b6b); }
.df-pagehint { font-size: 12px; color: var(--dsw-alias-label-tertiary, #9a9a9a); }
.df-footer { display: flex; align-items: center; justify-content: space-between; gap: 14px;
  flex-wrap: wrap; margin-top: 6px; padding: 16px 8px 4px;
  border-top: 1px solid var(--dsw-alias-border-l1, rgba(0,0,0,.08)); }
.df-footlink { display: inline-flex; align-items: center; gap: 6px;
  color: var(--dsw-alias-label-secondary, #6b6b6b); font-size: 12px; line-height: 20px; text-decoration: none; }
.df-footlink:hover { color: var(--dsw-alias-label-primary, #111); }
.df-footsponsor { gap: 8px; }
.df-footlabel { color: var(--dsw-alias-label-tertiary, #9a9a9a); }
.df-sponsorLogo { height: 16px; width: auto; display: block; opacity: .8; }
.df-footname { color: var(--dsw-alias-label-secondary, #6b6b6b); }


@media (max-width: 560px) {
  .df-wrap { padding: 18px 16px calc(72px + env(safe-area-inset-bottom, 0px)); gap: 16px; }
  .df-footer { flex-direction: column; align-items: flex-start; gap: 10px; padding: 14px 2px 4px; }
  .df-headwrap { gap: 10px; }
  .df-row { padding: 16px 2px; gap: 10px; }
  .df-rowtitle { font-size: 15px; }
  .df-meta { font-size: 11.5px; gap: 6px; }
  .df-row { flex-wrap: wrap; gap: 8px; }
  .df-rowmain { flex: 1 1 100%; }
  .df-side { flex: 1 1 100%; justify-content: flex-start; gap: 14px; padding-top: 2px; }
  .df-cmt { padding: 14px 2px; }
  .df-textareaBig { min-height: 240px; }
  .df-composeTitle { font-size: 18px; }
  .df-cmt[data-depth="1"] { margin-left: 14px; }
  .df-cmt[data-depth="2"] { margin-left: 28px; }
}
`;
    }

    /* ----------------------------------------------------------- components */

    function TokenForm({ onSaved, onCancel }) {
      const [token, setToken] = useState('');
      const [assets, setAssets] = useState(config?.assetsRepo ?? '');
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');
      const [show, setShow] = useState(false);

      const submit = async () => {
        const value = token.trim();
        if (!value) {
          setError(copy().err_auth_invalid);
          return;
        }
        setBusy(true);
        setError('');
        const result = await api('/api/dsh-forum/config', {
          method: 'POST',
          body: { token: value, assetsRepo: assets.trim() },
        });
        setBusy(false);
        if (result?.ok && result.hasToken) {
          onSaved(result.viewer?.login ?? '');
          return;
        }
        setError(messageFor(result?.error ?? 'unknown'));
      };

      return h(
        'div',
        { className: 'df-form', 'data-forum-token-form': '1' },
        h(
          'div',
          { style: { display: 'flex', gap: 8 } },
          h('input', {
            className: 'df-input',
            type: show ? 'text' : 'password',
            autoComplete: 'off',
            spellCheck: false,
            placeholder: copy().tokenPlaceholder,
            value: token,
            onChange: (event) => setToken(event.target.value),
          }),
          h(
            'button',
            { className: 'df-btn', type: 'button', title: show ? 'hide' : 'show', onClick: () => setShow((v) => !v) },
            show ? '•••' : '👁',
          ),
        ),
        h('div', { className: 'df-fieldlabel' }, copy().assetsLabel),
        h('input', {
          className: 'df-input',
          type: 'text',
          autoComplete: 'off',
          spellCheck: false,
          placeholder: copy().assetsPlaceholder,
          value: assets,
          onChange: (event) => setAssets(event.target.value),
        }),
        h('div', { className: 'df-hint' }, copy().assetsHint),
        h(
          'div',
          { style: { display: 'flex', gap: 8, alignItems: 'center' } },
          h(
            'button',
            { className: 'df-btn', type: 'button', 'data-primary': '1', disabled: busy, onClick: submit },
            busy ? copy().saving : copy().save,
          ),
          onCancel
            ? h('button', { className: 'df-btn', type: 'button', onClick: onCancel }, copy().cancel)
            : null,
          error ? h('span', { className: 'df-err' }, error) : null,
        ),
      );
    }

    function StepList() {
      const t = copy();
      return h(
        'ol',
        { className: 'df-steps' },
        h('li', { key: '1' }, t.step1),
        h('li', { key: '2' }, t.step2),
        h('li', { key: '3' }, t.step3),
      );
    }

    function Gate({ onConfigure }) {
      const t = copy();
      const [open, setOpen] = useState(false);
      return h(
        'div',
        { className: 'df-gate', 'data-forum-gate': '1' },
        h('div', { className: 'df-gatetitle' }, t.gateTitle),
        h('div', { className: 'df-hint' }, t.gateBody),
        h(
          'div',
          { style: { display: 'flex', gap: 8 } },
          h('button', { className: 'df-btn', type: 'button', onClick: () => setOpen((v) => !v) }, t.gateHowto),
          h('button', { className: 'df-btn', type: 'button', 'data-primary': '1', onClick: onConfigure }, t.gatePaste),
        ),
        open ? h(StepList) : null,
      );
    }

    function CommentNode({ node, childrenMap, depth, onReply }) {
      const kids = childrenMap.get(node.id) || [];
      return h(
        React.Fragment,
        null,
        h(
          'div',
          { className: 'df-cmt', 'data-depth': String(depth), 'data-cmt-id': String(node.id) },
          h('div', { className: 'df-avatar' }, node.author.slice(0, 1)),
          h(
            'div',
            { className: 'df-cmtmain' },
            h(
              'div',
              { className: 'df-meta' },
              h('span', null, `@${node.author}`),
              h('span', null, relative(node.createdAt)),
            ),
            h('div', { className: 'df-cmtbody' }, h(Markdown, { text: node.body, className: 'df-bodytight' })),
            h(
              'button',
              { className: 'df-replybtn', type: 'button', onClick: () => onReply(node) },
              copy().reply,
            ),
          ),
        ),
        kids.length && depth < 2
          ? kids.map((kid) =>
              h(CommentNode, {
                key: kid.id,
                node: kid,
                childrenMap,
                depth: depth + 1,
                onReply,
              }),
            )
          : null,
      );
    }

    function ForumPanel() {
      const t = copy();
      const [config, setConfig] = useState(null);
      const [tab, setTab] = useState('all');
      const [seenAt, setSeenAt] = useState(() => Number(window.localStorage.getItem('dsh-forum:seen') || 0));
      const [items, setItems] = useState([]);
      const [loading, setLoading] = useState(true);
      const [error, setError] = useState('');
      const [view, setView] = useState({ name: 'list' });
      const [post, setPost] = useState(null);
      const [postLoading, setPostLoading] = useState(false);
      const [favorites, setFavorites] = useState([]);
      const [upvoted, setUpvoted] = useState({});
      const [composer, setComposer] = useState(null);
      const [busy, setBusy] = useState(false);
      const [notice, setNotice] = useState('');
      const [showSettings, setShowSettings] = useState(false);
      const [page, setPage] = useState(1);
      const [cursors, setCursors] = useState([]);
      const [hasNext, setHasNext] = useState(false);
      const [endCursor, setEndCursor] = useState(null);
      const [total, setTotal] = useState(null);
      const [pageSize, setPageSize] = useState(30);
      const [query, setQuery] = useState('');
      const [searching, setSearching] = useState(false);

      const loadConfig = useCallback(async () => {
        const result = await api('/api/dsh-forum/config');
        setConfig(result);
        setFavorites(Array.isArray(result?.favorites) ? result.favorites : []);
        return result;
      }, []);

      const loadList = useCallback(async (kind = tab, opts = {}) => {
        setLoading(true);
        setError('');
        const targetPage = opts.page ?? 1;
        const text = String(opts.query ?? query ?? '').trim();
        const after =
          opts.after !== undefined ? opts.after : targetPage > 1 ? cursors[targetPage - 2] ?? null : null;
        if (kind === 'fav') {
          const cfg = await api('/api/dsh-forum/config');
          const nums = Array.isArray(cfg?.favorites) ? cfg.favorites : [];
          setFavorites(nums);
          if (!nums.length) {
            setLoading(false);
            setItems([]);
            return;
          }
          const results = await Promise.all(
            nums.slice(0, 30).map((n) => api(`/api/dsh-forum/post?number=${encodeURIComponent(n)}`)),
          );
          setLoading(false);
          setItems(results.filter((r) => r?.ok && r.post).map((r) => r.post));
          return;
        }
        const endpoint = text
          ? `/api/dsh-forum/search?q=${encodeURIComponent(text)}`
          : `/api/dsh-forum/list?kind=${encodeURIComponent(kind)}${after ? `&after=${encodeURIComponent(after)}` : `&page=${targetPage}`}`;
        const result = await api(endpoint);
        setLoading(false);
        setSearching(Boolean(text));
        if (!result?.ok) {
          setError(messageFor(result?.error?.code ?? 'unknown'));
          setItems([]);
          setPage(targetPage);
          setHasNext(false);
          setEndCursor(null);
          setTotal(null);
          return;
        }
        setItems(result.items || []);
        setPage(targetPage);
        setHasNext(Boolean(result?.pageInfo?.hasNextPage ?? result?.hasMore));
        setEndCursor(result?.pageInfo?.endCursor ?? null);
        setTotal(Number.isFinite(result?.total) ? result.total : null);
        if (Number.isFinite(result?.pageSize) && result.pageSize > 0) setPageSize(result.pageSize);
        if (Array.isArray(result.favorites)) setFavorites(result.favorites);
      }, [tab, query, cursors]);

      /** 未读：列表里更新时间晚于上次「标记已读」时间的帖子数。 */
      const unseen = (() => {
        if (!seenAt) return 0;
        let n = 0;
        for (const item of items) {
          const at = Date.parse(item.updatedAt || item.createdAt || '') || 0;
          if (at > seenAt) n += 1;
        }
        return n;
      })();

      const markSeen = useCallback(() => {
        const now = Date.now();
        try { window.localStorage.setItem('dsh-forum:seen', String(now)); } catch (e) { /* ignore */ }
        setSeenAt(now);
      }, []);

      const switchTab = useCallback(
        (kind) => {
          setTab(kind);
          setQuery('');
          setSearching(false);
          setPage(1);
          setCursors([]);
          setHasNext(false);
          setEndCursor(null);
          setTotal(null);
          loadList(kind, { page: 1, after: null, query: '' });
        },
        [loadList],
      );

      const goNext = useCallback(() => {
        if (!hasNext) return;
        const stack = cursors.slice();
        stack[page - 1] = endCursor;
        setCursors(stack);
        loadList(tab, { page: page + 1, after: endCursor });
      }, [hasNext, cursors, page, endCursor, loadList, tab]);

      const goPrev = useCallback(() => {
        if (page <= 1) return;
        const prev = page - 1;
        loadList(tab, { page: prev, after: prev > 1 ? cursors[prev - 2] ?? null : null });
      }, [page, cursors, loadList, tab]);

      const runSearch = useCallback(
        (value) => {
          const text = String(value ?? '').trim();
          setQuery(text);
          setSearching(Boolean(text));
          setPage(1);
          setCursors([]);
          setHasNext(false);
          setEndCursor(null);
          setTotal(null);
          loadList(tab, { page: 1, after: null, query: text });
        },
        [loadList, tab],
      );

      useEffect(() => {
        renderStyle();
        loadConfig().then(() => loadList('all'));
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, []);

      const openPost = async (number) => {
        setView({ name: 'post', number });
        setPost(null);
        setPostLoading(true);
        setError('');
        const result = await api(`/api/dsh-forum/post?number=${number}`);
        setPostLoading(false);
        if (!result?.ok) {
          setError(messageFor(result?.error?.code ?? 'unknown'));
          return;
        }
        setPost(result.post);
        if (Array.isArray(result.favorites)) setFavorites(result.favorites);
      };

      const backToList = () => {
        setView({ name: 'list' });
        setPost(null);
        setComposer(null);
        setError('');
        loadList(tab);
      };

      const submitPost = async ({ kind, title, body }) => {
        setBusy(true);
        setError('');
        const result = await api('/api/dsh-forum/post', { method: 'POST', body: { kind, title, body } });
        setBusy(false);
        if (!result?.ok) {
          setError(messageFor(result?.error ?? 'unknown'));
          return false;
        }
        setComposer(null);
        await loadList(tab);
        await openPost(result.post.number);
        return true;
      };

      const submitComment = async ({ number, body, replyToId }) => {
        setBusy(true);
        setError('');
        const result = await api('/api/dsh-forum/comment', {
          method: 'POST',
          body: { number, body, replyToId },
        });
        setBusy(false);
        if (!result?.ok) {
          setError(messageFor(result?.error ?? 'unknown'));
          return false;
        }
        await openPost(number);
        return true;
      };

      const toggleLike = async (number) => {
        const result = await api('/api/dsh-forum/like', { method: 'POST', body: { number } });
        if (!result?.ok) {
          setError(messageFor(result?.error ?? 'unknown'));
          return;
        }
        setUpvoted((prev) => ({ ...prev, [number]: result.upvoted }));
        if (post && post.number === number) {
          setPost((prev) =>
            prev ? { ...prev, upvotes: result.count, upvoteCount: result.count, viewerHasUpvoted: result.upvoted } : prev,
          );
        } else {
          setItems((prev) => prev.map((item) => (item.number === number ? { ...item, upvotes: result.count } : item)));
        }
      };

      const toggleFav = async (number) => {
        const result = await api('/api/dsh-forum/favorite', { method: 'POST', body: { number } });
        if (!result?.ok) {
          setError(messageFor(result?.error ?? 'unknown'));
          return;
        }
        setFavorites(result.favorites || []);
        if (tab === 'fav') await loadList('fav');
      };

      const hasToken = Boolean(config?.hasToken);
      const viewerLogin = config?.viewer?.login || '';
      const favSet = new Set(favorites);

      const composing = Boolean(composer && composer.kind !== 'comment');

      function UpdateBadge() {
    const [latest, setLatest] = React.useState('');
    React.useEffect(() => {
      const key = 'dsh-update:KunKun24/dsh-forum';
      const cmp = (a, b) => {
        const pa = String(a || '').replace(/^v/, '').split('.').map((x) => Number(x) || 0);
        const pb = String(b || '').replace(/^v/, '').split('.').map((x) => Number(x) || 0);
        for (let i = 0; i < 3; i += 1) { const d = (pa[i] || 0) - (pb[i] || 0); if (d) return d > 0 ? 1 : -1; }
        return 0;
      };
      try {
        const cached = JSON.parse(window.localStorage.getItem(key) || 'null');
        if (cached && Date.now() - cached.at < 6 * 3600 * 1000) {
          if (cmp(cached.latest, '0.2.1') > 0) setLatest(cached.latest);
          return;
        }
      } catch (e) {}
      fetch('https://api.github.com/repos/KunKun24/dsh-forum/releases/latest', { headers: { accept: 'application/vnd.github+json' } })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          const tag = String((d && d.tag_name) || '').replace(/^v/, '');
          if (!tag) return;
          try { window.localStorage.setItem(key, JSON.stringify({ at: Date.now(), latest: tag })); } catch (e) {}
          if (cmp(tag, '0.2.1') > 0) setLatest(tag);
        }).catch(() => {});
    }, []);
    if (!latest) return null;
    return h('a', {
      href: 'https://github.com/KunKun24/dsh-forum/releases/latest',
      target: '_blank',
      rel: 'noopener noreferrer',
      style: { fontSize: 11, padding: '1px 7px', borderRadius: 999, textDecoration: 'none', color: '#1a7f37', background: 'rgba(46,160,67,.12)', border: '1px solid rgba(46,160,67,.3)' },
    }, 'v' + latest + ' 可用');
  }

  const header = h(
        'div',
        { className: 'df-headwrap' },
        h(
          'div',
          { className: 'df-head' },
          h('h1', { className: 'df-h1' }, t.title),
          h('span', { className: 'df-spacer' }),
          h(UpdateBadge, null),
          hasToken
            ? h('span', { className: 'df-chip', title: t.loginAs }, viewerLogin ? `@${viewerLogin}` : t.session)
            : h('span', { className: 'df-chip' }, t.noToken),
          h(
            'button',
            {
              className: 'df-iconbtn',
              type: 'button',
              title: t.settings,
              onClick: () => setShowSettings((v) => !v),
            },
            IconSettings(16),
          ),
        ),
        h('div', { className: 'df-sub' }, t.subtitle),
        showSettings
          ? h(
              'div',
              { className: 'df-card', 'data-forum-settings': '1' },
              h('div', { className: 'df-gatetitle' }, t.tokenTitle),
              h('div', { className: 'df-hint' }, t.tokenIntro),
              hasToken
                ? h(
                    'div',
                    { style: { display: 'flex', gap: 8, alignItems: 'center' } },
                    h('span', { className: 'df-hint' }, viewerLogin ? `${t.loginAs} @${viewerLogin}` : t.session),
                    h(
                      'button',
                      {
                        className: 'df-btn',
                        type: 'button',
                        onClick: async () => {
                          await api('/api/dsh-forum/config', { method: 'POST', body: { token: '' } });
                          setConfig((prev) => ({ ...prev, hasToken: false, viewer: null, readOnly: true }));
                          setNotice('');
                        },
                      },
                      t.remove,
                    ),
                  )
                : h(TokenForm, {
                    onSaved: async (login) => {
                      setConfig((prev) => ({ ...prev, hasToken: true, readOnly: false, viewer: { login } }));
                      setShowSettings(false);
                      await loadList(tab);
                    },
                  }),
              h(StepList),
              h('div', { className: 'df-hint', 'data-forum-favnote': '1' }, t.favNote),
            )
          : null,
        view.name === 'list' && !composing
          ? h(
              'div',
              { className: 'df-bar' },
              h(
                'button',
                { className: 'df-tab', type: 'button', 'data-on': tab === 'all' ? '1' : '0', onClick: () => switchTab('all') },
                t.latest,
              ),
              h(
                'button',
                { className: 'df-tab', type: 'button', 'data-on': tab === 'question' ? '1' : '0', onClick: () => switchTab('question') },
                t.questions,
              ),
              h(
                'button',
                {
                  className: 'df-tab',
                  type: 'button',
                  'data-on': tab === 'fav' ? '1' : '0',
                  onClick: () => switchTab('fav'),
                },
                t.saved,
              ),
              unseen > 0
                ? h(
                    'button',
                    {
                      className: 'df-tab',
                      type: 'button',
                      title: '标记已读',
                      style: { color: '#1a7f37' },
                      onClick: markSeen,
                    },
                    unseen + ' 条新动态',
                  )
                : null,
              h(
                'div',
                { style: { marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 } },
                h(
                  'button',
                  { className: 'df-iconbtn', type: 'button', title: t.refresh, onClick: () => loadList(tab) },
                  IconRefresh(16),
                ),
                h(
                  'button',
                  {
                    className: 'df-btn',
                    type: 'button',
                    'data-primary': '1',
                    disabled: !hasToken,
                    onClick: () => {
                      setError('');
                      setComposer({ kind: tab === 'question' ? 'question' : 'discussion' });
                    },
                  },
                  tab === 'question' ? t.ask : t.post,
                ),
              ),
            )
          : null,
      );

      let body;
      if (composing) {
        body = h(ComposeView, {
          key: 'compose',
          kind: composer.kind,
          busy,
          hasToken,
          assetsRepo: config?.assetsRepo,
          onCancel: () => setComposer(null),
          onSubmit: submitPost,
        });
      } else if (view.name === 'list') {
        const listNode = h(
          'div',
          { className: 'df-list' },
          loading && items.length === 0
            ? [0, 1, 2, 3].map((i) => h('div', { key: i, className: 'df-skel' }))
            : items.map((item) =>
                h(
                  'div',
                  { key: item.number, className: 'df-row', 'data-post': String(item.number), onClick: () => openPost(item.number) },
                  h(
                    'div',
                    { className: 'df-rowmain' },
                    h('div', { className: 'df-rowtitle' }, item.title),
                    h(
                      'div',
                      { className: 'df-meta' },
                      item.category ? h('span', { className: 'df-chip' }, item.category) : null,
                      h('span', null, `@${item.author}`),
                      h('span', null, relative(item.createdAt)),
                    ),
                  ),
                  h(
                    'div',
                    { className: 'df-side' },
                    h('span', { className: 'df-stat' }, IconChat(13), String(item.comments ?? 0)),
                    h(
                      'button',
                      {
                        className: 'df-iconbtn',
                        type: 'button',
                        'data-on': upvoted[item.number] ? '1' : '0',
                        title: t.upvote,
                        onClick: (event) => {
                          event.stopPropagation();
                          if (!hasToken) {
                            setNotice(t.err_auth_required);
                            return;
                          }
                          toggleLike(item.number);
                        },
                      },
                      IconUp(15),
                    ),
                    typeof item.upvotes === 'number'
                      ? h('span', { className: 'df-stat' }, String(item.upvotes))
                      : null,
                    h(
                      'button',
                      {
                        className: 'df-iconbtn',
                        type: 'button',
                        'data-on': favSet.has(item.number) ? '1' : '0',
                        title: favSet.has(item.number) ? t.faved : t.fav,
                        onClick: (event) => {
                          event.stopPropagation();
                          toggleFav(item.number);
                        },
                      },
                      IconBookmark(15, favSet.has(item.number)),
                    ),
                  ),
                ),
              ),
        );

        const searchBar = h(
          'div',
          { className: 'df-searchbar' },
          h(
            'div',
            { className: 'df-searchwrap' },
            IconSearch(15),
            h('input', {
              className: 'df-search',
              type: 'search',
              value: query,
              placeholder: t.searchPlaceholder,
              'data-forum-search': '1',
              onChange: (event) => {
                const next = event.target.value;
                setQuery(next);
                if (!next.trim()) runSearch('');
              },
              onKeyDown: (event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  runSearch(event.currentTarget.value);
                }
              },
            }),
          ),
          h(
            'button',
            { className: 'df-btn df-btnghost', type: 'button', 'data-search-go': '1', onClick: () => runSearch(query) },
            t.searchGo,
          ),
          query
            ? h(
                'button',
                { className: 'df-btn df-btnghost', type: 'button', 'data-search-clear': '1', onClick: () => runSearch('') },
                t.clear,
              )
            : null,
        );

        const showPager = !searching && (tab === 'all' || tab === 'question');
        const pager = showPager
          ? h(
              'div',
              { className: 'df-pager' },
              h(
                'button',
                {
                  className: 'df-btn df-btnghost',
                  type: 'button',
                  'data-pager': 'prev',
                  disabled: page <= 1 || loading,
                  onClick: goPrev,
                },
                t.prevPage,
              ),
              h(
                'span',
                { className: 'df-pageinfo', 'data-forum-page': '1' },
                Number.isFinite(total) && total > 0
                  ? t.pageOfTotal
                      .replace('{n}', String(page))
                      .replace('{m}', String(Math.max(1, Math.ceil(total / (pageSize || 30)))))
                  : t.pageOf.replace('{n}', String(page)),
              ),
              h(
                'span',
                { className: 'df-pagehint', 'data-forum-pagehint': '1' },
                Number.isFinite(total) && total > 0
                  ? t.totalPosts.replace('{t}', String(total))
                  : hasNext
                    ? t.hasMore
                    : t.lastPage,
              ),
              h(
                'button',
                {
                  className: 'df-btn df-btnghost',
                  type: 'button',
                  'data-pager': 'next',
                  disabled: !hasNext || loading,
                  onClick: goNext,
                },
                t.nextPage,
              ),
            )
          : null;

        body = h(
          'div',
          null,
          searchBar,
          listNode,
          !loading && items.length === 0 && !error
            ? h('div', { className: 'df-hint' }, tab === 'fav' ? t.emptyFav : searching ? t.emptySearch : t.empty)
            : null,
          pager,
        );
      } else {
        body = h(
          'div',
          null,
          h(
            'div',
            { className: 'df-bar', style: { marginBottom: 12 } },
            h('button', { className: 'df-btn', type: 'button', onClick: backToList }, IconBack(15), t.back),
            h('span', { className: 'df-spacer' }),
          h(UpdateBadge, null),
            post
              ? h(
                  'a',
                  { className: 'df-btn', href: post.htmlUrl, target: '_blank', rel: 'noreferrer' },
                  IconExternal(15),
                  t.openGithub,
                )
              : null,
          ),
          postLoading
            ? h('div', { className: 'df-skel', style: { height: 120 } })
            : post
            ? h(
                React.Fragment,
                null,
                h(
                  'div',
                  { className: 'df-card', 'data-forum-post': String(post.number) },
                  h('h2', { className: 'df-posttitle' }, post.title),
                  h(
                    'div',
                    { className: 'df-meta' },
                    post.category ? h('span', { className: 'df-chip' }, post.category) : null,
                    h('span', null, `@${post.author}`),
                    h('span', null, relative(post.createdAt)),
                    h('span', null, `${post.comments ?? 0} ${t.comments}`),
                  ),
                  h(BodyText, { text: post.body }),
                  h(
                    'div',
                    { className: 'df-bar' },
                    h(
                      'button',
                      {
                        className: 'df-btn',
                        type: 'button',
                        'data-on':
                          (post.viewerHasUpvoted ?? upvoted[post.number]) ? '1' : '0',
                        onClick: () => (hasToken ? toggleLike(post.number) : setNotice(t.err_auth_required)),
                      },
                      IconUp(15),
                      `${t.upvote} ${post.upvoteCount ?? post.upvotes ?? 0}`,
                    ),
                    h(
                      'button',
                      {
                        className: 'df-btn',
                        type: 'button',
                        'data-on': favSet.has(post.number) ? '1' : '0',
                        onClick: () => toggleFav(post.number),
                      },
                      IconBookmark(15, favSet.has(post.number)),
                      favSet.has(post.number) ? t.faved : t.fav,
                    ),
                  ),
                ),
                h(
                  'div',
                  { className: 'df-cmts', 'data-forum-comments': '1' },
                  buildTree(post.commentsList || []).map((node) =>
                    h(CommentNode, {
                      key: node.id,
                      node,
                      childrenMap: buildChildren(post.commentsList || []),
                      depth: 0,
                      onReply: (target) =>
                        setComposer({ kind: 'comment', number: post.number, replyTo: target }),
                    }),
                  ),
                  (post.commentsList || []).length === 0
                    ? h('div', { className: 'df-hint', style: { padding: '12px 0' } }, t.empty)
                    : null,
                ),
                hasToken
                  ? composer && composer.kind === 'comment' && composer.number === post.number
                    ? h(CommentComposer, {
                        replyTo: composer.replyTo,
                        busy,
                        onCancel: () => setComposer(null),
                        onSubmit: (text) =>
                          submitComment({
                            number: post.number,
                            body: text,
                            replyToId: composer.replyTo?.nodeId ?? null,
                          }),
                      })
                    : h(
                        'button',
                        {
                          className: 'df-btn',
                          type: 'button',
                          style: { alignSelf: 'flex-start' },
                          onClick: () => setComposer({ kind: 'comment', number: post.number }),
                        },
                        t.comment,
                      )
                  : h(Gate, { onConfigure: () => setShowSettings(true) }),
              )
            : null,
        );
      }

      const footer = h(
        'div',
        { className: 'df-footer' },
        h(
          'a',
          {
            className: 'df-footlink',
            style: FOOT_COLOR,
            href: 'https://github.com/KunKun24/dsh-forum',
            target: '_blank',
            rel: 'noreferrer noopener',
            'data-forum-gh': '1',
            title: 'github.com/KunKun24/dsh-forum',
          },
          IconCode(15),
          h('span', null, t.repoLink),
          IconExternal(13),
        ),
        h(
          'a',
          {
            className: 'df-footlink df-footsponsor',
            style: FOOT_COLOR,
            href: 'https://jiyan.和泉纱雾.cn',
            target: '_blank',
            rel: 'noreferrer noopener',
            'data-forum-sponsor': '1',
            title: 'jiyan.和泉纱雾.cn',
          },
          IconHeart(15),
          h('span', { className: 'df-footlabel' }, t.sponsor),
          h('img', {
            className: 'df-sponsorLogo',
            src: SPONSOR_LOGO,
            alt: t.sponsorName,
          }),
          h('span', { className: 'df-footname' }, t.sponsorName),
        ),
      );

      return h(
        'div',
        { 'data-forum-root': '1' },
        h(
          'div',
          { className: 'df-wrap' },
          header,
          error ? h('div', { className: 'df-err' }, error) : null,
          notice ? h('div', { className: 'df-hint' }, notice) : null,
          body,
          footer,
        ),
      );
    }

    function buildChildren(list) {
      const map = new Map();
      for (const comment of list) {
        if (!comment.parentId) continue;
        if (!map.has(comment.parentId)) map.set(comment.parentId, []);
        map.get(comment.parentId).push(comment);
      }
      return map;
    }

    function buildTree(list) {
      return list.filter((comment) => !comment.parentId);
    }

    function ComposeView({ kind, busy, hasToken, assetsRepo, onCancel, onSubmit }) {
      const t = copy();
      const [title, setTitle] = useState('');
      const [text, setText] = useState('');
      const [preview, setPreview] = useState(false);
      const [uploading, setUploading] = useState(false);
      const [note, setNote] = useState('');
      const areaRef = useRef(null);
      const fileRef = useRef(null);

      const draftKey = `dsh-forum-draft:${kind}`;
      useEffect(() => {
        let raw = null;
        try { raw = localStorage.getItem(draftKey); } catch { raw = null; }
        if (!raw) return;
        try {
          const saved = JSON.parse(raw);
          const restoredTitle = typeof saved?.title === 'string' ? saved.title : '';
          const restoredText = typeof saved?.text === 'string' ? saved.text : '';
          if (restoredTitle) setTitle(restoredTitle);
          if (restoredText) setText(restoredText);
          if (restoredTitle || restoredText) setNote(t.draftRestored);
        } catch { /* 坏草稿直接忽略 */ }
      }, [draftKey]);
      useEffect(() => {
        const timer = setTimeout(() => {
          try {
            if (!title.trim() && !text.trim()) localStorage.removeItem(draftKey);
            else localStorage.setItem(draftKey, JSON.stringify({ title, text, at: Date.now() }));
          } catch { /* 存不了就算了 */ }
        }, 400);
        return () => clearTimeout(timer);
      }, [draftKey, title, text]);

      const surround = (before, after, placeholder) => {
        const el = areaRef.current;
        if (!el) return;
        const start = el.selectionStart ?? el.value.length;
        const end = el.selectionEnd ?? start;
        const picked = el.value.slice(start, end) || placeholder;
        const next = `${el.value.slice(0, start)}${before}${picked}${after}${el.value.slice(end)}`;
        setText(next);
        requestAnimationFrame(() => {
          el.focus();
          el.setSelectionRange(start + before.length, start + before.length + picked.length);
        });
      };

      const insertBlock = (snippet) => {
        const el = areaRef.current;
        if (!el) return;
        const start = el.selectionStart ?? el.value.length;
        const before = el.value.slice(0, start);
        const pad = before && !/\n$/.test(before) ? '\n' : '';
        const next = `${before}${pad}${snippet}\n${el.value.slice(start)}`;
        setText(next);
        requestAnimationFrame(() => el.focus());
      };

      const insertImage = (url) => {
        if (!url) return;
        insertBlock(`![图片](${url})`);
      };

      const onPaste = async (event) => {
        const file = Array.from(event.clipboardData?.files ?? []).find((item) => /^image\//.test(item.type));
        if (!file) return;
        event.preventDefault();
        setNote(t.pasteUploading);
        await pickFile(file);
      };

      const pickFile = async (file) => {
        if (!file) return;
        setUploading(true);
        setNote('');
        try {
          const dataUrl = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => reject(new Error('read failed'));
            reader.readAsDataURL(file);
          });
          const result = await api('/api/dsh-forum/upload', {
            method: 'POST',
            body: { filename: file.name, content: dataUrl },
          });
          if (!result?.ok) {
            setNote(messageFor(result?.error ?? 'unknown'));
            return;
          }
          insertImage(result.url);
          setNote(t.uploaded);
        } catch {
          setNote(messageFor('unknown'));
        } finally {
          setUploading(false);
          if (fileRef.current) fileRef.current.value = '';
        }
      };

      const toolButton = (label, title2, onClick) =>
        h('button', { className: 'df-tool', type: 'button', title: title2, onClick }, label);

      return h(
        'div',
        { className: 'df-compose', 'data-forum-compose': kind },
        h(
          'div',
          { className: 'df-bar' },
          h('button', { className: 'df-btn', type: 'button', onClick: onCancel }, `\u2190 ${t.backToFeed}`),
          h(
            'div',
            { style: { marginLeft: 'auto', display: 'flex', gap: 6, alignItems: 'center' } },
            h(
              'button',
              {
                className: 'df-tab',
                type: 'button',
                'data-on': preview ? '1' : '0',
                onClick: () => setPreview((v) => !v),
              },
              t.preview,
            ),
          ),
        ),
        h('div', { className: 'df-composeTitle' }, kind === 'question' ? t.askTitle : t.postTitle),
        h('div', { className: 'df-hint' }, t.publicNote),
        h('input', {
          className: 'df-input df-inputTitle',
          placeholder: t.writeTitle,
          value: title,
          maxLength: 200,
          onChange: (event) => setTitle(event.target.value),
        }),
        preview
          ? h(
              'div',
              { className: 'df-preview' },
              title ? h('div', { className: 'df-previewTitle' }, title) : null,
              text.trim() ? h(Markdown, { text }) : h('div', { className: 'df-hint' }, t.previewEmpty),
            )
          : h(
              'div',
              { className: 'df-editor' },
              h(
                'div',
                { className: 'df-toolbar' },
                toolButton('B', t.mdBold, () => surround('**', '**', t.mdBold)),
                toolButton('I', t.mdItalic, () => surround('*', '*', t.mdItalic)),
                toolButton('</>', t.mdCode, () => surround('`', '`', 'code')),
                toolButton('{}', t.mdBlock, () => insertBlock('```\n代码\n```')),
                toolButton('“”', t.mdQuote, () => insertBlock('> 引用')),
                toolButton('•', t.mdList, () => insertBlock('- 条目\n- 条目')),
                toolButton('🔗'.replace('🔗', '#'), t.mdLink, () => surround('[', '](https://)', '链接文字')),
                h(
                  'button',
                  {
                    className: 'df-tool',
                    type: 'button',
                    title: t.mdImage,
                    disabled: uploading,
                    onClick: () => {
                      const url = window.prompt(t.mdImagePrompt, 'https://');
                      if (url && /^https?:\/\//i.test(url.trim())) insertImage(url.trim());
                    },
                  },
                  'IMG',
                ),
                h(
                  'button',
                  {
                    className: 'df-tool',
                    type: 'button',
                    title: t.uploadHint,
                    disabled: uploading || !assetsRepo,
                    onClick: () => fileRef.current?.click(),
                  },
                  uploading ? t.uploading : t.upload,
                ),
                h('input', {
                  ref: fileRef,
                  type: 'file',
                  accept: 'image/png,image/jpeg,image/gif,image/webp',
                  style: { display: 'none' },
                  onChange: (event) => pickFile(event.target.files?.[0]),
                }),
              ),
              h('textarea', {
                ref: areaRef,
                className: 'df-textarea df-textareaBig',
                placeholder: t.writeBody,
                value: text,
                onChange: (event) => setText(event.target.value),
                onPaste,
              }),
            ),
        note ? h('div', { className: 'df-hint' }, note) : null,
        h('div', { className: 'df-hint' }, assetsRepo ? `${t.uploadTarget}${assetsRepo}` : t.uploadUnset),
        h(
          'div',
          { className: 'df-bar', style: { marginTop: 4 } },
          h(
            'button',
            {
              className: 'df-btn',
              type: 'button',
              'data-primary': '1',
              disabled: busy || !hasToken || title.trim().length < 5 || text.trim().length < 10,
              onClick: async () => {
                const done = await onSubmit({ kind, title: title.trim(), body: text.trim() });
                if (done) {
                  setTitle('');
                  setText('');
                  try { localStorage.removeItem(draftKey); } catch { /* 忽略 */ }
                }
              },
            },
            busy ? t.sending : t.publish,
          ),
          h('button', { className: 'df-btn', type: 'button', onClick: onCancel }, t.cancel),
        ),
      );
    }

    function CommentComposer({ replyTo, busy, onCancel, onSubmit }) {
      const t = copy();
      const [text, setText] = useState('');
      const ref = useRef(null);
      useEffect(() => {
        const node = ref.current;
        if (!node) return;
        try {
          node.focus({ preventScroll: true });
        } catch {
          node.focus();
        }
        if (typeof node.scrollIntoView === 'function') {
          node.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      }, []);
      return h(
        'div',
        { className: 'df-form', style: { marginTop: 12 } },
        replyTo
          ? h('div', { className: 'df-hint' }, `${t.reply} @${replyTo.author}`)
          : null,
        h('textarea', {
          className: 'df-textarea',
          ref,
          placeholder: t.comment,
          value: text,
          onChange: (event) => setText(event.target.value),
        }),
        h(
          'div',
          { className: 'df-bar' },
          h(
            'button',
            {
              className: 'df-btn',
              type: 'button',
              'data-primary': '1',
              disabled: busy || text.trim().length < 1,
              onClick: async () => {
                const done = await onSubmit(text.trim());
                if (done) setText('');
              },
            },
            busy ? t.sending : t.send,
          ),
          h('button', { className: 'df-btn', type: 'button', onClick: onCancel }, t.cancel),
        ),
      );
    }

    /* ---------------------------------------------------------------- slots */

    function registerSlots(ctx) {
      try {
        if (!ctx || !ctx.slots) return;
        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register(
            {
              name: 'sidebar.panellist',
              id: NS,
              order: 36,
              label: () => copy().name,
            },
            IconChat,
          ),
        );
        ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: NS }, ForumPanel));
      } catch {
        /* hosts without the sidebar slots simply get no entry */
      }
    }

    function apply(ctx) {
      registerSlots(ctx);
    }

    return { apply, inject: ['slots'] };
  },
});
