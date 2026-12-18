# 元素、状态与事件

核心原则是让塔与怪物通过共享状态产生联动。先尝试组合已有规则，再考虑扩展脚本。配置只含数据。注册脚本检查引用，engine.js 在载入时预编译分派表，战斗帧内不读文件。

## 章节环境

`mechanics/climates.json` 为指定章节的全部怪物提供统一环境，不改写单个怪物 JSON。当前第三章「暮雪山谷」启用 `frost` 霜寒环境：

- `slowEffect: 0.5`：冰缓与毒沼的实际减速幅度减半。原减速 65% 变为 32.5%，原移速倍率 0.35 在受冰缓目标上体现为 0.675；原本抵抗冰缓的 0.8 倍率同样只保留一半减速效果，环境后为 0.9。
- `freezeImmune: true`：所有冻结效果在施加前被 `freezeImmune()` 拦截，首领和精英同样生效。
- `spawn()` 给每只怪物写入共享的 `u.climate`。`slowSpeed()`、`mireSpeed()` 负责移动与延迟命中预测，`freezeImmune()` 负责攻击效果免疫。章节选择页显示环境名称、减速削弱比例和冻结免疫提示。

新增环境时在 climates.json 添加唯一 `id`、`chapter`（1 到 5）、名称、`slowEffect`（0 到 1，1 表示不削弱）、`freezeImmune`。注册校验拒绝重复章节、越界值和非布尔免疫。不要把环境写成某章怪物编号白名单。

## 结算顺序

1. systems/battle.js 持续刷怪，处理已有持续伤害、恢复、移动与地面区域，再按脉冲更新支援并搜索目标。光环按世界坐标判定，跨路线也生效。
2. towers/behaviors.js 的 resolveVolley 计算基础倍率、克制、爆炸衰减和物种 hit 特性。元素索引由 elements.json 固定。天崩沿用 impact，蚀骨沿用 poison，伤害统计保留各自塔编号。
3. reactions.json 按 priority 升序检查，同一次命中只取第一条满足的反应。any 表示任意一个到期时间晚于当前时刻的状态。multiplier 乘伤害，consume 清除匹配状态，extend 延长 seconds。反应记入触发塔并尝试破阵。天崩使用独立预判、落地和震屏脚本，也查询反应表。
4. 普通弹道随后结算标记、塔 effects、处决判定与 hurt。hurt 统一计算主力减伤、阵型、易损和剩余生命上限。持续伤害与处决跳过直击减伤。易损助攻单列，避免重复加进总伤害。攻击末尾添加燃烧、缓速、毒伤或击退。
5. 死亡移除后登记击杀、残留物，战斗完成再由 systems/economy.js 结算。局内不扣金币。

## 组合效果

在某座普通塔的 effects 里顺序添加以下两条，可以让进化后每第四次出手标记敌人，并对已标记的敌人增伤。第二条能读到第一条刚写入的状态。此例仅为创作演示。

```json
[
  {"trigger":"evolvedHit","every":4,"status":"mark","seconds":2},
  {"trigger":"hit","requires":"mark","multiplier":1.15}
]
```

- trigger 支持 hit、evolvedHit、ultimateHit。every 按出手次数计算。requires 要求已有状态，excludeBoss 和 eliteOnly 用于筛选。status 可施加 mark、freeze、mire，实际冻结还检查免疫。maxHp 和 bossHp 同时填写，分别追加普通敌人与首领最大生命比例伤害。
- statuses.json 定义刷新方式。refresh 覆盖到期时间，longest 取最晚结束，strongest 由地面脚本选取最高强度并续时，stack 用于蚀骨易损。burn 还需伤害来源和每秒伤害，slow 需减速值，poison 需两条独立毒计时。此类复合状态在专用脚本写入。新状态需定义生命周期、清理、相关免疫、图鉴标签及校验。
- 例如新增一条反应 `{"name":"共振","priority":7,"element":"light","any":["slow"],"multiplier":1.1}`，无需逐个修改光系塔和受影响物种。优先级相同按文件顺序。检查与现有反应是否争用同一状态。
- formation.json 维护类型、种族、光环强度、主力减伤、破阵窗口和说明。systems/formation.js 定义空间采样、来源与阻断条件。调数值时同步校对说明。
- monsters/behaviors.js 的 hitRules 返回伤害倍率，moveRules 返回移速倍率。允许改变传入单位的局部状态。不要在每次命中全场扫描、查询字符串表或动态编译表达式。

### 精英庇护

`formation.json` 的 `eliteAura` 定义精英支配的通用光环，不按物种或塔编号写例外：

```json
{
  "fromChapter": 3,
  "radius": 112,
  "refresh": 0.6,
  "speed": 1.1,
  "guard": 0.86,
  "resist": 0.75
}
```

- `fromChapter` 指定开始生效的章节，当前从第三章开始，避免改变前两章的新档成长。光环源是未冻结、未沉默且未暴露的普通精英，首领不提供光环。目标是非首领、非精英的普通怪物，只按世界坐标判定，可跨路线生效。
- 每 0.25 秒的阵型脉冲刷新目标，光环脱离范围、精英死亡或被控制后会在 `refresh` 秒内自然消失。多个精英只刷新同一光环，不叠加层数。
- `speed` 乘目标移速；`guard` 乘目标受到的直击与持续伤害，处决仍按剩余生命结算且不减少。`resist` 同时缩短燃烧、冰缓、冻结、标记、毒和其他负面的持续时间，并乘热伤、毒持续与击退抗性。
- 受光环影响者也保留原有阵型支援，两者独立结算。战报将光环减少的有效伤害单列为精英庇护。
- 调数值时同步核对说明、图鉴提示和 `tests/formation.cjs` 的来源失效、首领例外、距离边界与不叠加用例。

## 验证

运行 `node data/register.cjs` 和 `node tests/content.cjs`，再运行 tests 下的 interactions、formation、meteor、lava 四个 cjs。新增复杂规则时至少覆盖触发、不满足条件、到期、首领和统计归属。用 [模拟器](../balance/README.md) 对比单系、联动和提高攻击等级三种路线。
