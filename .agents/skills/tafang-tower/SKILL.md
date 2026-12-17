---
name: tafang-tower
description: 在无尽守域中新增防御塔、修改基础属性、成长、专精、技能、建造额度、英雄解锁、攻击特效或伤害统计时使用。
---

# 无尽守域 · towers

先读[模块手册](../../../towers/README.md)。在仓库根目录操作。

1. 按塔名定位配置，先核对 attack.element、成长和解锁费用。新增塔沿用最接近的模板，并在 data/identity.json 尾部追加，不要移动旧存档编号。
2. 检查 systems/economy.js 的面板公式与 towers/behaviors.js 的实际命中。优先用 effects 组合已有状态。范围递减统一使用径向衰减函数，配置写在塔的 `special.linear` 与 `special.curve`，按强化后的实际半径归一化。特殊弹道需核对延迟、范围、持续伤害来源、音效和界面。
3. 执行 `node data/register.cjs`，不要手改 data/catalog.js。用 `node tests/名称.cjs` 跑 capacity、interactions 及对应的 lava 或 meteor。保持数值的重构再跑 `node tests/parity.cjs`。
4. 执行 `node build.cjs` 和 `node tests/browser.cjs --single`。调试截图放在 spin。交付时说明数据改动、实际验证及尚未覆盖的场景。
