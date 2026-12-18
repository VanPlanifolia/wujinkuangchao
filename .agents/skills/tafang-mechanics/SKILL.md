---
name: tafang-mechanics
description: 在无尽守域设计或排查元素反应、减益、易损、处决、阵型、克制、触发顺序与跨塔联动时使用。
---

# 无尽守域 · mechanics

先读[模块手册](../../../mechanics/README.md)。在仓库根目录操作。

1. 先写明触发方、目标、条件、持续时间、叠加、清除和首领例外。复用通用状态和有优先级的反应，避免按两种单位的编号写专门配对。精英光环统一放在 `formation.json` 的 `eliteAura`，只给普通小怪生效；目标不同时叠加，精英被控制时失效。
2. 章节环境放在 `mechanics/climates.json`，由 `climateAt()` 写入出怪。减速削实用 `slowSpeed()` 和 `mireSpeed()` 同时覆盖实际移动与延迟命中预测，冻结免疫用 `freezeImmune()`，不要单独硬编码某一章怪物。对照 mechanics/engine.js、systems/formation.js 与 hurt 的顺序，新增配置字段要加入注册校验和界面说明。
3. 执行 `node data/register.cjs`，不要手改 data/catalog.js。用 `node tests/名称.cjs` 跑 content、interactions、formation、meteor 和 lava。保持数值的重构再跑 `node tests/parity.cjs`。
4. 执行 `node build.cjs` 和 `node tests/browser.cjs --single`。调试截图放在 spin。交付时说明数据改动、实际验证及尚未覆盖的场景。
