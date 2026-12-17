---
name: tafang-music
description: 为《无尽守域》制作、修改和注册原创 8-bit 芯片音乐。用于新增 BGM、编写 JSON 曲谱、制作唱片封面、配置收藏室解锁或章节与首领音乐切换。
---

# 无尽守域音乐制作

在含有 `music/register.cjs` 和 `build.cjs` 的项目根目录工作。先读 [音乐制作与注册指南](../../../music/README.md)，按其中的 JSON 示例、调式表和字段约定编写曲谱。

## 作曲与封面

- 每首曲目使用 `music/scores/<专辑>/<key>.json`。新曲使用唯一英文短标识，修改既有曲目时保留原 key。按用户指定的情绪、场景和节拍创作原创旋律。
- 舒缓主题可参考 [远方的灯火](../../../music/scores/theme/lanterns.json) 的乐句留白。首领曲可对照 [熔火征途](../../../music/scores/chapter-5/volcano.json) 与 [终焉熔心](../../../music/scores/chapter-5/molten-heart.json)，沿用同章 BPM 和主音，通过低音、节奏和调式制造变化。
- 旧谱每小节八格，和弦根音数量应与小节数相等。需要多轨、半音、独立鼓谱或立体声时使用 version 2，每小节十六格，按 [多轨手册](../../../music/multitrack.md) 编写。舒缓布阵曲参考 [《茉莉》](../../../music/scores/chapter-1/jasmine-in-formation.json)，首领曲参考《破阵曲 · 终焉》。检查最后一小节回到开头的衔接，长时间挂机曲注意保留休止与强弱变化。
- 为新曲设计匹配主题的 `cover.color` 和 `cover.paths`。按 64 × 64 圆形唱片构图，避开中心轴。封面路径直接保存在曲谱中。

## 注册与场景

- 单独收藏曲设 `scene: null`。替换场景音乐时，将旧曲的 scene 置空，再给新曲分配该场景，保留旧曲供收藏。检查加载、主菜单、通关片尾曲，以及每章布阵曲、常规曲、首领曲各有一个绑定。
- `unlockAfter` 控制正式版收藏条件。仅加载曲、主菜单曲和第一章《茉莉》默认收藏。后续布阵曲在上章末关通关后解锁，战斗曲和首领曲在本章末关通关后解锁。调试版允许全部试听，不写入通关记录。
- 执行 `node music/register.cjs` 后检查注册结果。提交曲谱时同步保留生成的 `music/catalog.js`，不要手改该文件。一般新增曲目只需曲谱和生成的曲库。

## 验证与交付

运行 `node tests/browser.cjs --music` 验证开发版。需要交付单文件时运行 `node build.cjs`，再运行 `node tests/browser.cjs --single --music --preview`。涉及加载曲时另跑 `node tests/browser.cjs --loading`。修改注册逻辑或指南示例时用 `node tests/catalog.cjs --browser` 验证临时曲库。

检查新增曲目的名称、封面、解锁条件、暂停续播和只读进度条。截图及试听文件放在 `spin/`。默认测试导出的是主菜单曲，若需交付新曲试听，按指南用 `ChipMusic.render` 指定新曲 key。说明曲谱路径、场景绑定、解锁方式与验证结果，区分自动合成测试和实际听感。
