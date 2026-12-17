---
name: tafang-balance
description: 在无尽守域评估或修改关卡难度、经济、刷怪量、金币核心收益、升级价格、版本对比与自动推图时使用。
---

# 无尽守域 · balance

先读[模块手册](../../../balance/README.md)。在仓库根目录操作。

1. 改动前用 balance/simulator.cjs 的 --output 和固定种子保存报告，选择开局、章节末尾、跨章和后期关卡。区分独立沙盒和 --progress 零资源推图。
2. 每次调整一类参数，用相同参数和 --compare 复测。兼顾失败收益、无伤补发、突破升级后的爽感和持续投入后的可通关性，保留纯放置和局外经济。报告重试、收益、漏怪、同屏峰值及策略限制。
3. 执行 `node data/register.cjs`，不要手改 data/catalog.js。用 `node tests/名称.cjs` 跑 balance、opening 和 progression。`parity` 默认对照当前基准；有意改数值时用 `--legacy` 核对旧差异，确认后写新基准，不覆盖历史文件。
4. 执行 `node build.cjs` 和 `node tests/browser.cjs --single`。调试截图放在 spin。交付时说明数据改动、实际验证及尚未覆盖的场景。

经济调整先运行 node balance/budget.cjs。推图体验阈值为 6 次，通关上限为 8 次，禁止直接放宽阈值以通过回归。
