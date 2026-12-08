# 原型入口与链接更新

- 后续更改原型 HTML、预览和上传 GitHub Pages 链接，都以项目根目录的 `index.html` 为唯一入口。设备视图使用同一 HTML 的 `#device` 路由。
- 本项目只维护一个 HTML 入口 `index.html`。Cozie AI 和 Air2 的源码与资源都放在本项目内。修改 `cozie-view.template`、`device-view.template` 或配套源码后，运行 `node build-offline.mjs` 原位更新 `index.html`，预览和交付都使用这个文件。
- 每次更新 Cozie AI 的 GitHub Pages 时，使用最新确认的 `index.html` 和配套资源。用户指定新来源时先合入本项目，再从统一入口发布。
- 发布前确认文件及配套资源是否为最新；不能仅凭项目目录或文件修改时间假定来源。来源不明确时先向用户确认。
- Cozie 和设备视图必须从同一个 HTML 打开；检查实际加载的脚本和样式，发布前对照用户提供的截图验证关键界面。
- 发布后核对线上 HTML 和设备资源，验证网页链接可访问。
