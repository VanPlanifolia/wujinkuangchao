# 怪物配置与扩展

每个物种一份 JSON。目录 insects、goblins、beasts、spirits、demons、worms 对应虫族、哥布林、野兽、精怪、恶魔、软体蠕虫。bosses 单独存五位章节首领。种族决定画法与残留物，战斗类型决定阵型与克制，行为由 traits 和抗性决定。三者可分别选择。

## 从铁甲虫开始

打开 [铁甲虫](insects/insects-02.json)。它属于虫族，family 为 2，第二章第 2 个加入怪池，生命为关卡基准的 1.8 倍。plate 规则让普通直击乘 0.85，中毒或遭受冲击时乘 1。重甲另有群体掩护。若同时加一个 traits 项 `{"event":"hit","rule":"element","element":"ice","factor":1.25}`，普通冰系直击将先乘 0.85 再乘 1.25。还会受塔克制与阵型影响。

|family|战斗类型|相互作用|
|---|---|---|
|0|虫群|获得更强的重甲掩护|
|1|疾行|共生支援可加速，冰缓或毒沼可阻断|
|2|重甲|掩护邻近同伴，中毒时暂停|
|3|灵体|迷雾降低重复同系直击，标记可阻断|
|4|再生|治疗同伴，中毒或灼烧阻断|
|5|寒裔|迷雾对同系连击的保护更强|

- chapter 从 1 开始。order 从 0 开始且章内连续。每章初始三个物种，小关逐渐开放，其余物种在第十关全部出现。主力类型见 balance/difficulty.json 的 priorities。检查早期关卡确实已有对应物种。
- 实际生命为 baseHealth × health × 精英倍率。移速为 speed × 章节倍率 × pace。color 是六位十六进制颜色。怪物图鉴显示 description 和本关未加成的生命与速度。
- resist.heat 控制燃烧、地火和陨坑灼烧，0 免疫持续热伤。poisonDuration、push 分别控制毒持续时间和击退距离。freeze、slow、firstSlow 表示免疫冻结、抵抗减速、抵挡首次冰缓。保留模板中的所有字段。
- regeneration 表示每秒回复最大生命比例，regenDelay 配合 regenerate 规则。dash 定义周期、持续时间与速度倍率，enrage 定义残血阈值、阻断状态、加速与是否覆盖现有速度。
- traits 的 hit 与 move 两组在载入时编译，各组按 JSON 顺序执行。对照 [行为函数](behaviors.js) 的同名方法查看参数和状态写入。factor 等字段在不同方法中的含义由对应方法决定。避免硬编码物种编号。写新规则时优先复用现有状态，给玩家留可观察的反制窗口。
- 首领按 chapter 选取，spawnAt 是刷出进度，health 乘关卡生命，speed 只乘章节速度倍率，leak 为抵达扣血。sprite 复用物种图像，前三章优先使用已有首领图集。首领走最长路径，不接受普通物种阵型和 traits。蚀骨可处决首领。
- 精英号令不写在单个物种中。formation.json 的 eliteAura 从第三章起让活跃精英为附近普通小怪提供移速、受伤减免和负面抗性；不叠加，不作用于精英、首领或处决伤害，精英被冻结、压制或破阵时暂时失效。

## 新增物种

1. 从同种族复制文件。设置新的小写 id 和同名文件，将 legacyId 设为现有物种数，在 data/identity.json 的 monsters 末尾追加 id。旧编号不可挪用。
2. 选择 chapter、order、family、速度与血量。追加到章尾最省事，插入中间需顺延后续 order。更新图鉴描述和克制提示。避免全伤害免疫。
3. 执行 `node data/register.cjs`、`node tests/content.cjs`、`node tests/interactions.cjs`、`node tests/formation.cjs`。新增物种后相应更新 tests/terrain.cjs 的数量断言。
4. 用 `node balance/simulator.cjs --monster insects-02 --stage 2-1` 做单物种实验，再去掉 --monster 验证混编效果。运行 `node build.cjs` 和 `node tests/browser.cjs --loading` 检查加载动画。
