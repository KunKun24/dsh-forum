# Changelog

## 0.1.0

首个可用版本，开发中，尚未上架插件市场。

- 侧栏「社区」面板，读写 `deepseek-ai/deepseek-harness` 的 Discussions
- 列表（最新 / 提问）、单帖、评论树（按 `parent_id` 组树，两层缩进）
- 正文与评论统一 Markdown 渲染（标题、粗体、斜体、删除线、行内代码、代码块、引用、列表、链接、图片）
- 发帖与提问改为独立编辑页，编辑器带「编辑 / 预览」切换与工具栏
- 插图两条路：粘贴图片 URL；上传到用户自己的资产仓库（Contents API），正文自适应宽度
- 点赞以 GitHub Upvote reaction 写入，计数匿名可读
- 收藏存本机（`~/.dsh/dsh-forum/favorites.json`），不跨设备
- 令牌只存宿主（`~/.dsh/dsh-forum/settings.json`，`0600`），客户端只知道 `hasToken`
- 写接口三层防护：DSH 登录态 + 同源校验 + `x-dsh-forum` 自定义头；发帖 60s / 评论 10s 节流
- 无令牌只读浏览
- 列表翻页：上一页 / 下一页 / 第 N / M 页 + 共 T 条，每页 30 条；登录后走 Discussions 游标分页（`pageInfo` + `totalCount`），未登录按偏移翻页（无总数，显示「还有更多 / 已到末页」）
- 搜索：按标题与正文关键字检索，结果复用列表渲染，无命中显示空状态；需要令牌
