# 平衡配置和实战模拟器

在项目根目录运行，使用与游戏相同的配置、布阵、寻路、攻击、伤害和结算函数。脚本自动注册内容，不读取浏览器存档。开发规划器和模拟器均不进入发行包。

## 配置入口

|文件|影响范围|
|---|---|
|difficulty.json|各章血量、关内增幅、怪量、开局例外、刷怪时长、速度、主力类型、射程和半径缩放|
|combat.json|克制、符文、核心技能、群攻目标数、标记、双毒和沼泽|
|economy.json|攻击与天赋价格、前置条件、增益价格及上限、离线结算|
|rewards.json|击杀、精英、首领、时间、胜败、完美收益、首通核心奖励和补领比例|
|../towers/*.json|每座塔的成长、专精、核心费、进化、特殊升级和扩建|
|../monsters/|物种生命与速度系数、抗性和行为、首领配置|
|../mechanics/|群体支援、元素、效果、状态与反应|

关卡内部编号为 `(章 - 1) × 10 + 小关 - 1`。章节数组从 0 开始。基础生命为章节起点乘 growth 的小关偏移次幂后取整。出怪数为 count 加 increment 乘小关偏移，前两关优先用 opening。实际生命不随玩家升级改变。

胜败均发金币。首次自然失守保底与烬火金币解锁价联动。「永久收益增益」中每兑换 1 核心，通关 4-10 后需 20 万金币，通关 5-10 后需 10 万，全关三星后需 5 万，次数不限。运行 `node balance/budget.cjs` 核对全量成本。关卡核心按首通及无伤补领结算，凝聚升级不追溯有伤重玩。非无伤先按 partial 支付，无伤通关或后续无伤补足本关剩余核心。重复挑战不再按场次或累计进度产核心。保留局外成长、战前布阵、连续出怪和全程放置。第四章、第五章提高基础生命和移速；第三章起启用精英庇护光环，小关增长保持平缓，搭配优于硬堆，同时给强化通关留空间。

## 常用命令

```powershell
node balance/simulator.cjs --stage 1-3
node balance/simulator.cjs --tower ember --level 6 --advanced --seed 41 --runs 3
node balance/simulator.cjs --monster insects-02 --stage 2-1
node balance/simulator.cjs --chapter 1 --formation mixed
node balance/simulator.cjs --all --formation control
node balance/simulator.cjs --progress --stage 1-10
node balance/simulator.cjs --progress --all --max-tries 12
```

- 默认独立沙盒。每关创建新档，按章节设定 4、10、25、45、70 级，可用 --level 覆盖。保持初始建造额度，依次装备至多三枚威力符文。--advanced 设四级技能、两项五级专精、可用进化和塔专属强化，用于机制压测。沙盒不核算前置资源。
- --formation 可选 starter 风羽烬火、mixed 初始四塔、control 冰雷毒风、siege 星陨光棱双英雄。默认比较前三组。--tower 改为单一塔种，--monster 替换普通池，保留精英和关底首领。支持英文 id、中文名称、数字索引。默认关卡 1-3，单物种默认所属章第十关。
- --progress 从零开始，每场结算后按 policy.js 的初始四塔策略消费真实收益和核心。指定关卡或章节时从第一关打到目标末尾。达到 --max-tries 后停止该次推图，检查最后一行胜败。该策略用于发现压力点，不代表最优玩法。不可和沙盒强化参数混用。
- --seed 控制子母弹等随机效果，--runs 独立重复。固定 0.05 秒一步，不绘制、不播放声音，不模拟离线奖励。后期大图耗时明显。--json 输出详细统计，--output 写入文件，含版本、场景、分塔伤害、处决、破阵、峰值同屏、收益与星级。

## 对比与回归

```powershell
node balance/simulator.cjs --stage 1-3 --seed 41 --output spin/before.json
# 保存后修改一项配置，再运行相同参数
node balance/simulator.cjs --stage 1-3 --seed 41 --compare spin/before.json --output spin/after.json
```

比较按运行序号、关卡、阵容和尝试次数匹配。先看是否出现卡关，再看 HP、击杀、金币、核心、DPS 差值。若策略提前通关或失败，还要查看新增与缺失的尝试。只比较同种场景和种子。

`node tests/parity.cjs` 用最新的 `tests/v052-frost-climate.json` 校验 50 关基础参数、面板、出怪池、收益样本和 5 场固定种子交战；`--previous` 对照 `v052-frost-slow65.json`，`--frost-base` 对照 `v052-frost-5x100.json`，`--starfall` 对照 `v046-starfall-cyclone.json`，`--pressure` 对照 `v046-pressure.json`，`--legacy` 对照 `v041.json` 历史基准。它不是全程录制。后续调整平衡时确认变动符合预期，再写新基准，不覆盖旧文件。

`node tests/progression.cjs` 用固定种子测试 50 关真实经济推图，单关最多 8 次，超过 6 次列入体验报告，追加 --strict 可对体验阈值断言。快速验证可先跑 `node tests/balance.cjs`、`node tests/opening.cjs`，后期抽测用 `node tests/balance.cjs 10:10 20:25 30:45 40:70 49:95`。发行前重新打包并执行 `node tests/browser.cjs --single`。

### 全收集预算

当前 50 关无伤合计 115 核心。双币解锁优先金币，含全部技能、进化、专属升级、扩建和收益增益，共需 427 核心。差额 312 核心，全部按三星价兑换需额外 1560 万金币。兑换不影响关卡领取记录，通关后也适用于旧档。
