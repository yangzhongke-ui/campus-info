# 校园资讯网站 — 课程设计作业

一个面向校园日常的前端演示网站，包含三个模块：
1. **吃饭 · 错峰就餐**：用食堂刷卡流水反推各窗口排队人数，预测未来 30 分钟走势，给出错峰建议。
2. **课表 · 空间导航**：把教学楼建成图（节点=教室/走廊，边=通道），为课程提供楼层简图、参照物与动线指引。
3. **自习室 · 座位情况**：展示各区域占用率、余座与全天趋势，识别"信息不对称"问题。

## 技术栈
- 原生 HTML / CSS / JavaScript（ES Module），无构建步骤。
- ECharts 5（已本地化到 `assets/echarts.min.js`，离线可用）。
- 数据存于 `assets/data/data.json`，约 730 KB。
- 纯静态，可直接部署到 GitHub Pages。

## 本地运行
必须用 HTTP 服务打开（因为用了 fetch 加载 JSON）：
```
cd 项目目录
npx serve .        # 或 python -m http.server 8000
浏览器打开 http://localhost:3000
```

## 部署到 GitHub Pages
1. 在 GitHub 新建仓库，例如 `campus-info`。
2. 把本目录所有文件上传到仓库根目录。
3. 仓库 Settings → Pages → Source 选 `main` 分支 / `root` 目录 → Save。
4. 等待 1–2 分钟，访问 `https://<用户名>.github.io/campus-info/`。

## 数据说明
所有数据由 `tools/gen_data.mjs` 模拟生成，不含任何真实个人信息。
重新生成：`node tools/gen_data.mjs assets/data/data.json`

## 目录结构
```
index.html          首页
canteen.html        吃饭模块
timetable.html      课表模块
studyroom.html      自习室模块
assets/css/style.css
assets/js/alg.js    排队人数反推算法（Little 定律）
assets/js/*.js      各页面交互逻辑
assets/data/data.json
assets/echarts.min.js
tools/              数据生成与验证脚本
```