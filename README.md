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

## Figma 1.0 更新

默认从首页进入。点击底部最右侧的 Cozie 小兔子，开启新聊天并显示对话内的三项引导。右上角加号和历史页的 New Chat 也会开启新聊天。左上角打开 History。`#v1/index` 提供场景索引。参考界面来自 Figma 原生图层及素材导出，`v1.js` 负责交互。

可重新生成独立 HTML 文件：

```sh
node build-offline.mjs "/绝对路径/Cozie AI 原型.html"
```

生成文件可直接在浏览器中离线打开。Cozie 和 Air2 由同一个 HTML 打开，Device 标签切换到设备视图。移动离线原型时请一起移动 HTML 和 `device-air2/` 资源目录。编辑源码后运行 `node build-offline.mjs index.html` 更新本地网页和发布入口。Source Serif 4 随原型内嵌，Aeonik Soft Pro 在未安装时回退至 Avenir Next。授权、识别与照护数据用本地示例演示。

可直接打开 `#v1/intro` 重看首次引导。选择睡眠、儿保报告或喂养与睡眠后，对话中会显示对应的 Apple Health 授权卡、PDF 上传卡或 Care log 授权卡。选择 Just chat for now 可直接聊天。数据卡的 Ask Cozie 和回答里的 Data used 可以往返。系统授权、报告字段和来源数据在本地模拟。

### Demo 走查

打开 `Prototype scenarios`，在 `Demo 走查` 下选择起点。

1. **懂你智能**。从首页点 Cozie，选择 `Understand your sleep & recovery`，确认 Apple Health 授权，查看首条洞察，再点 `Use sample checkup PDF`。发送 `Bonnie woke up 4 times last night. Is something wrong?`，打开 `Data used`，切换到 Bonnie，再返回回答。
2. **专业可信**。先发送 `How do I know if my baby is getting enough milk?`，观察从思考到出卡，横滑并点开全屏，查看来源后退出。发送 `Help me plan a workday pumping schedule`，完成两步追问，再点建议问题 `What should I pack for pumping at work?`，勾选并保存清单，设置提醒。
3. **主动贴心**。从「提醒」入口点 `Check in 30 sec`，查看带着喂养洞察打开的对话。回索引选「欢迎信与日记」，依次点 `Open our diary`、`Today’s story`、`Add a line`。
4. **低负担记录**。走查入口预装了三张图和一份 PDF。发送后观察识别过程，选定模糊记录的时间，保存到照护记录，再点 `View in calendar`。回到确认卡后可以撤销。当你重新从这条走查入口开始，上一次走查保存的示例记录会被清除。

### 对话组件的使用规则

- 默认用正文直接回答。缺少会影响回答的信息，且可以用少量明确选项收集时，在当前回复内放追问选择卡。每次展示一题，每题最多 3 个选项。互斥用单选，可同时成立用多选。`Skip` 跳过本题，最后一题提交或跳过都会继续生成回复。
- 同一张追问卡承载作答和提交态。提交后在原位置收起为一行摘要，`Edit` 回填原选项。确认修改后更新同一轮的答案和回复。用户在改答时取消，保留上一次提交。
- 回答完成后，只有存在相关的下一步问题才展示建议，每轮最多 3 条。点击走同一个发送入口，用户开始输入时收起，当前对话已问过的问题不再出现。
- 直接引用用切片引用卡，保留 1–2 句原文并突出主句。主题概览用要点卡，展示 3 条已预审要点和来源。需要动手时用清单卡，最多 4 个必要项，勾选即时保存，可写入计划或复用提醒。
- 需要循证解释时用专家图文卡。正文用一两句回应，卡组按判断、解释、观察、做法、何时求助排序，共 3–6 张。每卡含标题、图、最多 45 词的正文和原始来源链接，来源字段齐全才可展示。卡组下方展示审核信息与相关个人数据。

当前离线聊天用本地示例提供追问和建议的内容。可在 `#v1/chat` 发送 `Help me plan a workday pumping schedule` 或 `Help me plan a bedtime routine`，两类问题进入同一个组件流程。
