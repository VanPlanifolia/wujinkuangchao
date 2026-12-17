---
name: tafang-achievements
description: 为《无尽守域》新增或调整成就、事件触发、隐藏条件、像素唱片徽章、稀有度提示音、音乐收藏室暗号及其存档与回档规则。
---

# 无尽守域 · 成就

先读 [成就手册](../../../achievements/README.md)，核对现有条目、触发入口和测试。涉及收藏曲时同时看 [音乐手册](../../../music/README.md)。

- 在 achievements/engine.js 维护稳定 id、事件、稀有度、隐藏属性、文案与独立图标。图标使用 64 × 64 路径，在小尺寸复核轮廓。四档依次为普通、稀有、珍藏和史诗。
- 条件满足时调用 ui/achievements.js 的 grantAchievements，只传事件名。右上角的独立奖杯提示显示 2 秒，不抢焦点。主导航「我的成就」使用 showPage(9)，点卡片才展示详情。避免在绘制中重复触发。检查重入、未达条件、同一事件多项解锁和隐藏内容泄露。
- 解锁状态跟随玩家存档。检查 data/config.js 新档和迁移、手动读档和切槽。新增暗号用 ui/collection.js 的 recordCodes 白名单，保持音乐收藏与关卡通关独立。
- 提示音走界面音量。检查静音、相邻稀有度的节奏与响度、重复获得不重播。执行 node tests/browser.cjs --music 和 node tests/browser.cjs --audio。发布时打包并加 --single 复查。
- 同步更新成就手册。玩家说明避免泄露隐藏暗号。
