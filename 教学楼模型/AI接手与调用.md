# 教学楼三维模型｜AI 接手与调用

任务入口：打开同目录的 `教学楼_交互漫游.html`。这是离线成品，不需要服务器、安装库或网络。先复制整个目录再开发，避免影响演示。不要直接修改成品里的内嵌数据。

## 1. 直接使用或嵌入

- 直接用最新 Edge / Chrome 打开。需启用 WebGL 2。右上输入 305 回车可跨层定位；输入 30 可选择候选项；按 Esc 收起。漫游中选中房间会回到定位视角。
- 外部网页可把单文件放到站点的静态目录。嵌入示例（保留文件名或对应改名）：

```html
<iframe title="教学楼" src="./教学楼_交互漫游.html#room=305" style="width:100%;height:80vh;border:0"></iframe>
```

- 仅需模型时导入 `教学楼_楼梯贯通_v02.glb`（glTF 2.0，三层独立节点，Y 向上）。房号搜索、漫游、分级透明是查看器的功能，不在 GLB 里。
- 首次定位用 URL 片段 `#room=308A`。地址片段变化也会响应。直接在文件地址后拼接，不用设置路由。

## 2. 运行时 API

页面内或同源 iframe 的 `contentWindow` 上，等待 `window.campusMap` 出现。不同源和本地文件 iframe 无法保证能跨窗口访问，请优先用上面的片段 URL。

```js
const api = window.campusMap; // 仅在查看器页面内执行
api.open('305');                 // 唯一匹配：切到三楼并定位，返回 true
const rows = api.find('103');    // 精确查找，返回 [{key,id,floor,name}, ...]，不改变镜头
const target = rows.find(r => r.name === '院长办公室');
if (target) api.locate(target.key); // 使用当前数据的唯一键消除同号歧义
```

- `open(value)` 遇到同号或未匹配返回 false 并提示，不随机跳转。`find` 没有结果时返回空数组；`locate(key)` 键无效返回 false。
- 门牌统一按字符串处理，支持大小写和全角数字。107、108 同指 108·107；一楼有两处 103。65 个有编号的房间记录，不等于教室数量；二楼西端 5 个问号不可按门牌检索。
- 若只需读数据：`工程/layout.json` 是从一到三楼的数组，每层有 `rooms` 和 `walls`。`rooms` 含 `f` 楼层、`i` 本层序号、`id` 门牌、`name` 名称、`cx/cz` 中心、`x/X/z/Z` 边界。键为 `${f}:${i}`，重排后重查，不要当永久 ID。平面坐标 x 从西到东 0–100，z 从北到南 0–27，并非米。

## 3. 二次开发与验证

在交接目录根执行：

```sh
node 工程/rebuild.cjs
```

仅改搜索、按钮、相机和展示：修改 `工程/viewer.js` 或 `工程/viewer.html` 后运行上面的命令。仅需 Node.js（已测 v24），不需 npm install。它读取既有 GLB 与布局，生成根目录 `教学楼_重建.html`，不会覆盖演示入口。`工程/viewer.html` 是模板，不能直接演示。

只有修改结构、门牌或建模几何时，才在备份副本运行 `node 工程/rebuild.cjs --geometry`。此命令会覆盖副本中的 layout.json 和同名 GLB，再执行校验与重建。布局源 `工程/布局.js`，建模 `model.py`，导出 `export.py`，几何校验 `validate.py`，合成 `pack.cjs`。需 Python 3、NumPy、Pillow 和 Windows 微软雅黑字体；可用环境变量 PYTHON 指定解释器。其他平台先适配 model.py 里的字体路径。

可选自动测试（Windows，需已有 playwright-core 和 Edge；在工程目录执行，参数为 playwright-core 目录而非入口文件）：

```sh
node check-search.cjs "<playwright-core目录>" "../教学楼_交互漫游.html"
```

同样的参数可用于 `test-view.cjs`、`check-overview.cjs`、`check-ground.cjs`、`check-stairs.cjs`。这些是无窗口回归脚本，会在当前目录生成检查截图。

## 4. 范围和已知偏差

- 仅按疏散图和导视牌估算教学楼 1–3 层，尺寸、座位、房间用途未经实测或最新校方核实，不能据此推断实时空教室。
- 本轮只做了搜索和交接。用户最新反馈中梯宽窄梯与上下行关系有误，但明确暂缓修改，故仍保留 v02 原状。不要擅改楼梯、材质或鼠标拖动方向。
- 默认三层展开；可合拢、切楼层、显示房号、切换透明墙。操作采用左键旋转、右键平移、滚轮缩放；漫游用 WASD，Esc 退出。
- 此目录是独立快照，不含账户、原始录屏、对话、浏览器配置或外部服务。