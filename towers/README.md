# 防御塔配置与扩展

在仓库根目录运行命令。每座塔对应本目录下一个 UTF-8 JSON。改完执行 `node data/register.cjs`，再刷新开发版。单文件执行 `node build.cjs`，会自动注册。不要改生成的 data/catalog.js。

## 先找到要调的量

|文件|战斗定位|两项专精|
|---|---|---|
|arrow.json 风羽|快速直击|攻速、目标数|
|ember.json 烬火|抛射溅射和地火|燃烧、火圈|
|frost.json 霜晶|以塔为圆心的寒潮|冰缓强度、持续时间|
|thunder.json 雷鸣|多目标放电|目标数、距离|
|starfall.json 星陨|对重甲远射|重甲增伤、陨坑|
|vine.json 腐藤|减速毒沼|毒伤、持续时间|
|prism.json 光棱|优先高生命目标|精英增伤、目标数|
|cyclone.json 旋风|击退|位移、半径|
|cataclysm.json 天崩|预判密集区域、首领优先|重甲增伤、陨坑|
|bone.json 蚀骨|易损、累计命中处决|毒伤、持续时间|

- id 等于文件名去掉扩展名。legacyId 持久化到塔等级、符文、布阵及统计行。data/identity.json 的顺序必须保持，新增只在尾部追加。研究所按是否有 hero 分组展示。
- base.damage 为单发基础伤害，cooldown 单位秒，range 为地图缩放前的世界像素。growth 为每级线性伤害增量，0.15 表示每级多 15% 基础伤害。实际面板由 systems/economy.js 的 stats 计算。天崩额外乘 special.power，射程由对角线计算。
- attack.element 决定攻击模板、元素反应与同系判断。radius 是溅射半径，targets 是目标上限，delay 为飞行或扩散秒数。霜晶按射程扩散、天崩按实际陨坑计算，这两种攻击不受普通目标数限制。普通攻击目标数会随关卡、技能和天赋增长。
- counter.strong 和 weak 是战斗类型编号，见 [怪物手册](../monsters/README.md)。crowd 只影响开发版规划器对群攻的估值。
- talents 的 step 是实际增量。description 可插入 {step} 或 {percent}。四级 skills 依次定义名称和核心费。共用的核心倍率见 [平衡手册](../balance/README.md)。evolution 记录进化等级、第二天赋门槛、核心费和说明。effects 按序执行，写法见 [机制手册](../mechanics/README.md)。
- unlock 中 gold 和 cores 是可选支付方式。hero 的 base 是前置塔编号，stage 从 0 开始，9 即 1-10。英雄独立计数。普通塔扩建价按当前容量索引 capacity.prices，数组末尾即上限。两座英雄另读 capacity.second。星陨的进化说明用于展示天崩，实际解锁走独立英雄入口。
- media.sprite、evolvedSprite 指现有塔图集格子，sound 指已有音效编号，fxSeconds 决定落点动画时长。专用动作在 ui/effects.js、ui/meteor.js、ui/miasma.js。要新增造型，需同步扩展 ui/pixel.js 的图集和注册校验。

## 两个修改例子

只调烬火基础半径时改 ember.json 的 attack.radius。只调火圈成长时改第二个 talent 的 step。烬火和星陨共用径向范围衰减：`special.linear` 与 `special.curve` 定义衰减曲线，x 为实际距离除以实际爆炸半径并限制在 0 到 1，倍率为 `1 - x × (linear - curve × x)`。实际半径会计入陨坑天赋、核心范围技能和章节倍率。星陨的中心为 100%，半径一半处 61.25%，边缘 35%；天崩英雄使用独立陨击逻辑。子母弹由 special.lava 控制，地火同区取最大值。改后运行 `node tests/meteor.cjs` 或 `tests/lava.cjs`。

新增复用已有模板的普通塔时，复制最接近的普通塔文件，更新 id、legacyId、名称、解锁与媒体，在 data/identity.json 的 towers 尾部追加 id。保留该模板所用的 special 字段。用 `node balance/simulator.cjs --tower 新ID --stage 1-3 --advanced` 验证，检查面板、伤害统计和进化。新火系、毒系沿用同系最后一次命中的持续伤害来源，不能独立叠加。独立英雄或全新弹道需要扩展 systems/battle.js、towers/behaviors.js、研究入口、图像和存档，照现有两个英雄加专项测试。

发行前运行 `node tests/content.cjs`、`node tests/capacity.cjs` 和浏览器测试。v0.41 基线固定了当时的塔数与数值。新增内容时检查统计上限等断言，保留旧基线供历史比对。

普通弹道可在 special 中同时配置 linear、curve 启用径向伤害衰减，缺省为等伤。系数必须为正，linear 至少为 curve 的两倍，边缘倍率不得为负。falloffLabel 可指定研究所显示的伤害名称。
