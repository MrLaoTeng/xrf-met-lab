# XRF MET Lab · V1.0 Preview 02

独立的中文能量色散 X 射线荧光（EDXRF）教学和仿真实验。浏览器计算，不上传数据。合成结果只供教学。当前版本为 1.0.0-preview.2，未验证真实机台定量性能。

[半导体量测总入口](https://mrlaoteng.github.io/xrf-met-lab/hub.html) · [课程](https://mrlaoteng.github.io/xrf-met-lab/) · [原子实验](https://mrlaoteng.github.io/xrf-met-lab/atom.html) · [光谱工作台](https://mrlaoteng.github.io/xrf-met-lab/sim.html)

## 材料库

23 种元素，32 种单层膜，11 个实验预设。在工作台「样品真值 → 膜层 / 衬底」选择。调整能量后可观察激发阈值。密度、成分与响应系数均为教学设定。

- 互连与薄膜：Ti、Cu、Al、W、Co、Ru、Ta、Mo、Ni、Hf、Zr、Ge。
- 氮化物和氧化物：TiN、TaN、WN、AlN、HfO₂、ZrO₂、Al₂O₃、TiO₂、Ta₂O₅、ZnO。
- 封装和常见金属：Au、Ag、Sn、Pd、Pt、Cr、V、Mn、Fe、Zn。
- Si 用于衬底和原子演示。化合物固定目标元素质量分数，未模拟 O、N 信号。不能由单一元素峰推断未知化学计量比或三维覆盖率。

可直接进入 [TiN 电极](https://mrlaoteng.github.io/xrf-met-lab/sim.html?recipe=electrode)、[高 k 介质](https://mrlaoteng.github.io/xrf-met-lab/sim.html?recipe=highk)、[钨接触层](https://mrlaoteng.github.io/xrf-met-lab/sim.html?recipe=tungsten)。

## 如何打开

- 收到 XRF-Offline 离线目录时，保持四个 HTML 在同一目录，双击 hub.html、index.html、atom.html 或 sim.html。学习标记能否持久化取决于浏览器对本地文件存储的支持。
- 开发源码请在根目录执行 `python -m http.server 8016 --bind 127.0.0.1`，再打开 [教学](http://127.0.0.1:8016/)、[原子实验](http://127.0.0.1:8016/atom.html) 或 [光谱工作台](http://127.0.0.1:8016/sim.html)。原生 ES 模块需 HTTP 服务。
- Node.js 22+ 可运行 `node tools/portable.js` 生成 dist 目录。生成文件无需服务器，禁止手动维护副本。

## 第一次实验

1. 阅读「原子与电子能级」，点击「原子实验」。选择 Ti，点击「边下」再点击「边上」，切换壳层与能级视图，逐步观察空穴和 Kα₁。把路径改成 Auger，比较累计光子数。
2. 在工作台选「跨越吸收边」。4.80 keV 时只见衬底信号和背景。固定对比后改成 5.50 keV，看 Ti 峰出现。虚线只标参考能量。
3. 选「密度偏差」，固定初始谱。把厚度调到 25 nm、真实密度调到 3.60 g/cm³，保持假设密度 4.50。两条期望谱重合，报告厚度仍是 20 nm。观察采集加入噪声的影响。
4. 选「计数与重复性」，在 1 s、60 s 各连测十次。样本标准差只针对最新一批有效反演值。查看记录并导出 CSV。失败项保留原因。

## 操作与边界

实时预览不写记录。采集瞬时模拟指定有效时间，每次采集序号即随机种子。调参返回期望谱，选择预设清除对比谱。工作台的峰区缩放、Log 与 ROI 高亮只改变显示。纵轴自动缩放，建议固定对比后比较强度。切换材料 会同步重设真实密度和假设密度，入射能量保持不变。

参数面板下方可导入导出 xrf-1 Recipe、当前光谱 CSV 和 PNG。Recipe 只保存实验编号与参数。表格记录只保留本页最近 1000 条，刷新前请导出。学习进度存储在当前浏览器。课程与 Recipe 可独立访问，例如 index.html#density 和 sim.html?recipe=density。

## 开发地图

| 位置 | 职责 |
|---|---|
| src/lessons.js、teach.js、diagrams.js | 课程、自测、学习进度与示意图 |
| src/atom.js | 步进事件、退激路径与理想能道 |
| src/config.js | 谱线、范围、预设和输入校验 |
| src/physics.js | 期望谱和泊松采集 |
| src/analysis.js | 背景扣除、膜厚反演、统计 |
| src/sim.js、plot.js、common.js | 会话与文件、Canvas 光谱、导航 |
| tests、tools | 纯函数测试、浏览器验证、离线打包 |

详见 [模型](MODEL.md)、[数据来源](DATA_SOURCES.md)、[验证](TEST_REPORT.md)、[维护](AGENTS.md)、[部署](DEPLOY.md)、[后续路线](ROADMAP.md)。
