# dsh-forum · 社区

[简体中文](README.md) · [English](README.en.md)

![version](https://img.shields.io/badge/version-0.3.0-blue)
![license](https://img.shields.io/badge/license-MIT-green)
![dsh](https://img.shields.io/badge/DSH-%E2%89%A50.2.0--rc.2-5B54C8)
![AIGC](https://img.shields.io/badge/AIGC-assisted-8A63D2)
[![downloads](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/KunKun24/dsh-plugin-stats/main/badges/dsh-forum.json)](https://github.com/KunKun24/dsh-plugin-stats)

在 DSH 侧栏里直接逛官方社区：读帖、发帖、提问、评论、回复、点赞、收藏，都在面板里完成。

![社区面板演示](assets/demo.gif)

> DeepSeek Harness (DSH) 插件，需要 DSH 0.2.0-rc.2 及以上。

## 它做什么

DSH 的社区讨论在 GitHub 的 [`deepseek-ai/deepseek-harness` Discussions](https://github.com/deepseek-ai/deepseek-harness/discussions) 里。这个插件把那份列表和发帖流程搬进了侧栏：不用切浏览器、不用记 Markdown 语法，写完点发布就是一条真实的 Discussion。

它读写的是**公开社区**，不是你的私人便签：

- **看**：不用配置任何东西，插件匿名读公开列表与正文。
- **写**：发帖、提问、评论、回复、点赞，都以**你自己的 GitHub 账号**身份发出，任何人都能在 GitHub 上看到，作者显示为你的用户名。

## 功能

- **列表与单帖**：最新 / 提问两个视图，按更新时间倒序；列表直接显示分类、作者、时间、评论数与点赞数
- **发帖、提问是独立编辑页**，不再是列表上方的一小条
- **Markdown 真渲染**：标题、粗体、斜体、删除线、行内代码、代码块、引用、有序/无序列表、链接、图片；帖子正文与评论一视同仁
- **编辑器带预览切换**：左边写、点「预览」立刻看到渲染结果；工具栏一键插入粗体、代码、引用、列表、链接
- **插图三条路**：贴一个图片地址；**正文框里直接 Ctrl+V 粘贴剪贴板图片**（自动上传并插入）；或点「上传图片」把本地图提交到你的资产仓库，自动插入 `![图片](url)`
- **草稿自动保存**：停手 0.4 秒就把标题和正文写进本机，刷新、切面板都能接着写；发布成功后自动清空
- **评论与回复**：支持 Markdown，回复按 `parent_id` 组树，最多两层缩进
- **点赞**：写成 GitHub 的 Upvote reaction，作者与匿名访客都能看到计数，刷新/重开面板后状态与计数保持
- **收藏**：列表行或单帖点书签即收，顶部「收藏」标签页能翻回来、再点一次取消；存在本机（见下方「数据与隐私」）
- **翻页**：列表底部「上一页 / 下一页 / 第 N / M 页 · 共 T 条」，每页 30 条；配置令牌后走 Discussions 游标分页（`pageInfo` + `totalCount`），没有令牌时按偏移翻页（拿不到总数，只显示「第 N 页」与「还有更多 / 已到末页」）。第一页禁用「上一页」，`hasNextPage` 为 false 时禁用「下一页」
- **未读提示**：比上次「标记已读」更新的帖子汇总成「N 条新动态」，点一下清零
- **搜索**：按标题或正文关键字搜索，结果复用同一套列表（点赞、收藏、进入单帖照常）；没有命中会给出空状态提示，清空关键字就回到正常列表。搜索走 GitHub 的 discussion 搜索，需要令牌
- **无令牌只读**：没配令牌时可以正常浏览，只有发帖/评论/点赞这些写操作会提示去配置
- **极简黑白**：跟随 DSH 主题变量，只用内联 SVG 线稿图标，没有图片图标与 emoji

## 安装

### 方式一：从本地源码装（当前阶段）

```bash
dsh plugin --profile web add /path/to/dsh-forum
```

### 方式二：从 GitHub 装（发布后）

```bash
dsh plugin --profile web add https://github.com/KunKun24/dsh-forum
```

装完刷新页面，左侧栏底部会多出「社区」。

## 使用

### 1. 先看：不需要令牌

点侧栏「社区」，列表直接出来。点任意一行进单帖，正文与评论按 Markdown 渲染。

### 2. 再写：配一个 GitHub 令牌

右上角齿轮 → 粘贴令牌 → 校验。校验成功右上角会显示 `@你的用户名`。

令牌只需要 Discussions 权限，两种都行：

| 令牌类型 | 需要的权限 |
|---|---|
| Classic PAT | `public_repo`（或只给 `repo`） |
| Fine-grained PAT | 仓库 `deepseek-ai/deepseek-harness` 的 **Discussions: Read and write**，以及账号级 **Metadata: Read** |

> 插件不会把令牌发给任何第三方：它只存在本机的 `~/.dsh/dsh-forum/settings.json`（权限 `0600`），服务端用它直连 `api.github.com`；浏览器端只知道「有没有令牌」，拿不到令牌本身。

### 3. 上传图片（可选）

GitHub 没有给 Discussions 开图片上传接口（网页版走的是自家图床）。所以要在面板里上传图片，需要你自己的一个公开仓库当「图床」：

1. 新建一个公开仓库，比如 `你的名字/forum-assets`
2. 令牌补上 `Contents: Read and write`（classic 用 `public_repo` 即可）
3. 面板齿轮 → 「图片仓库（可选）」填 `你的名字/forum-assets` → 保存

之后点「上传图片」选图，插件会把它提交到 `forum/YYYY/MM/` 下，并用 `raw.githubusercontent.com` 的地址插进正文。不填这个仓库时，仍然可以贴图片 URL。

## 配置

设置面板里只有两项，都存在宿主侧：

| 配置 | 说明 | 默认 |
|---|---|---|
| GitHub 令牌 | 写操作（发帖/评论/点赞/上传）用，`0600` 落盘 | 空 |
| 图片仓库 | 上传图片时提交到哪个仓库，`owner/repo` | 空 |

命令行/环境变量方式（可选）：插件跟随 DSH 的 `DSH_HOME`，配置与收藏分别在 `$DSH_HOME/dsh-forum/settings.json` 与 `favorites.json`。

## 数据与隐私

- **内容公开**：通过插件发出的帖子、评论、点赞都写在 `deepseek-ai/deepseek-harness` 的公开 Discussions 里，带你的 GitHub 用户名，任何人都能看到、也能在 GitHub 上回复你。
- **令牌只在本机**：存于 `~/.dsh/dsh-forum/settings.json`，文件权限 `0600`，不会写入浏览器 localStorage，也不会随请求发往 GitHub 以外的地址。
- **收藏只在本机**：GitHub Discussions 没有「收藏」接口，所以收藏是本地文件 `~/.dsh/dsh-forum/favorites.json` 里的一串编号。**换设备看不到、重装会丢，其他人也看不到**。
- **无遥测**：插件不上报任何使用数据；唯一的网络请求是 GitHub API。
- **写接口防护**：宿主路由要求 DSH 登录态 + 同源来源 + 自定义请求头，防止别的网页借你的令牌发帖；发帖 60 秒、评论 10 秒节流。

## 限制与兼容

- 只读不需要令牌；写操作必须有令牌，且令牌账号必须能在这份公开仓库里发言。
- 匿名读走 GitHub 公开 API，按 IP 限流 60 次/小时；面板对列表做了 45 秒缓存、单帖 30 秒缓存，正常浏览不会触顶。
- 图片必须有一个公开资产仓库（GitHub 未开放 Discussions 的图片上传接口）。
- 收藏不跨设备、不跟随账号。
- 只支持 web 端（DSH 桌面/网页界面），不含 CLI。
- 需要 DSH `>= 0.2.0-rc.2`；更老的版本没有 `connection.fetch.register` 与 `main` 插槽。

## 版本与作者

- 版本：0.1.0（开发中，尚未上架插件市场）
- 作者：困困 <tg@sad1881>，MIT License

### AIGC 说明

这个插件的代码与文档是在 AI 辅助下完成的：结构、实现与文案由 AI 生成初稿，作者逐项审阅、修改，并在本机 DSH 上跑过真实流程（发帖、Markdown 渲染、插图、评论、点赞、收藏）后才提交。AI 参与不代表零缺陷：遇到问题请在 [Issues](https://github.com/KunKun24/dsh-forum/issues) 反馈。
