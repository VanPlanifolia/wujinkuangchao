---
name: tafang-attempts
description: 为《无尽守域》维护或扩展每关尝试次数、首次通关与首次三星记录，排障存档迁移和尝试类成就。
---

# 无尽守域 · 关卡尝试记录

先读 [尝试记录手册](../../../attempts/README.md) 和 [成就手册](../../../achievements/README.md)。

- 数据只放在 `p.stageAttempts`，通过 [attempts/engine.js](../../../attempts/engine.js) 操作。不要在界面或战斗循环里直接改 `total`、`clear`、`threeStar`。
- `start()` 在真实的非演示战斗开始时调用 `attemptBook.begin(p,p.level)` 并把序号放到 `b.attempt`。失败、手动停止和主动重开都算一次，不能改成只在胜利时计数。
- `finish()` 只在这一局结束时调用 `attemptBook.finish(...)`。首次通关以结算前 `p.wins` 为准，首次三星以结算前 `bestStars` 与本次 `clearStars` 为准；手动停止和失败不能填写里程碑。
- 旧档历史尝试不可恢复。`normalize()` 为已有进度的关卡建立 `legacy:true`，显示「旧档未记录」，禁止根据当前一次重玩就伪造 `clear:1` 或 `threeStar:1`。迁移要校验非负整数、`clear/threeStar <= total`，清理损坏字段。
- 新成就使用 `progress.when(player)` 读取 `attemptBook.get(player,n)`。结算写入尝试记录后调用 `reconcileAchievements()`，让新进度成就能在当前局弹出，仍沿用 2 秒展示加 1 秒间隔的串行队列。legacy 条目不能触发基于低尝试次数的成就。
- 界面展示放在结算弹窗与关卡选择卡片，保持文本 `尝试 / 首通 / 三星`。不要修改奖励、星级判定或核心领取逻辑。
- 验证运行 `node tests/attempts.cjs`、`node tests/balance.cjs`、`node tests/browser.cjs`。重点检查失败、手动停止、首次二星、首次三星、重复通关、旧档、读档回退和存档隔离。
