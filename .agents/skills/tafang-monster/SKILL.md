---
name: tafang-monster
description: 在无尽守域新增或调整怪物、种族、首领、抗性、移速、血量、刷怪池和行为时使用。
---

# 无尽守域 · monsters

先读[模块手册](../../../monsters/README.md)。在仓库根目录操作。

1. 按图鉴名称找到物种，区分 race、family、chapter 和 order。新增只追加 legacyId，确保 data/identity.json 同步，章内排序连续。
2. 组合已有 hit 和 move 规则，优先留出状态反制窗口。需要新行为时在 monsters/behaviors.js 登记参数化处理函数。核对图鉴、尸体、动画及首领例外。精英号令由 formation.json 的 eliteAura 统一处理，普通物种不得各自硬编码庇护。
3. 执行 `node data/register.cjs`，不要手改 data/catalog.js。用 `node tests/名称.cjs` 跑 terrain、formation、interactions。保持数值的重构再跑 `node tests/parity.cjs`。
4. 执行 `node build.cjs` 和 `node tests/browser.cjs --single`。调试截图放在 spin。交付时说明数据改动、实际验证及尚未覆盖的场景。
