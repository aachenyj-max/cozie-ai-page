# Cozie AI HTML 原型

在当前目录运行：

```sh
python3 -m http.server 8000
```

- 产品入口 <http://localhost:8000/>
- Figma 01–08 场景索引 <http://localhost:8000/#scenarios>
- 视觉基准为 402 × 874 CSS px。场景索引中各示例可单独打开，示例操作与产品入口的持久化数据隔离。

会话、记忆开关、计划和照护记录保存到浏览器。语音输入、AI 回复、计划生成、上传和安全提示使用本地示例，文件预览使用浏览器会话中的临时对象 URL。图片和文件合计最多 10 个，每个附件的演示大小上限为 20 MB。建议在同一个浏览器窗口体验上传和预览。

原稿字体为 Exposure 与 Aeonik Soft Pro。浏览器已安装相应字体时优先使用，否则回退到 Georgia／Avenir Next 等本地字体。Figma 导出的可用图标、插画和示例图片位于 `assets/`。
