# 无尽守域 · Agent 开发索引

本文件是接手项目的入口。玩法说明见 [README](README.md)，当前版本以 [VERSION](VERSION) 为准。遇到文档与代码不一致时，先复现并核对当前配置和测试。

## 前五分钟

1. 在项目根目录运行 `git status --short`，记录已有改动。Windows 工作目录通常是 `E:\mysafe\tafang`。以下命令均从根目录执行。
2. 双击 [index.html](index.html) 用 Chrome 或 Edge 试玩开发版。项目使用原生 JavaScript、Canvas 2D 和 Web Audio，无需安装 npm 依赖。注册、模拟和打包使用 Node.js。
3. 按下表打开本次任务的手册和 Skill。先确认数据来源及对应测试，再开始改动。只做评估时无需重新生成文件。
4. 改 JSON 后重新注册，刷新开发页。改数值前先保存同场景模拟结果。发布时重新生成单文件。

## 按任务找入口

|任务|先读|主要修改位置|
|---|---|---|
|新塔、成长、天赋、核心、变种、英雄|[塔手册](towers/README.md) · [tafang-tower](.agents/skills/tafang-tower/SKILL.md)|`towers/*.json`、[属性与购买](systems/economy.js)、[攻击行为](towers/behaviors.js)|
|物种、抗性、首领、章节怪池|[怪物手册](monsters/README.md) · [tafang-monster](.agents/skills/tafang-monster/SKILL.md)|`monsters/种族/*.json`、`monsters/bosses/`、[行为函数](monsters/behaviors.js)|
|状态、反应、章节环境、克制、群体支援、伤害归属|[机制手册](mechanics/README.md) · [tafang-mechanics](.agents/skills/tafang-mechanics/SKILL.md)|`mechanics/*.json`、[规则分派](mechanics/engine.js)、[阵型](systems/formation.js)、[伤害结算](systems/battle.js)|
|关卡难度、金币、核心、升级成本、推图|[平衡手册](balance/README.md) · [tafang-balance](.agents/skills/tafang-balance/SKILL.md)|`balance/*.json`、[模拟器](balance/simulator.cjs)、[消费策略](balance/policy.js)|
|BGM、封面、收藏室、首领切换|[音乐手册](music/README.md) · [tafang-music](.agents/skills/tafang-music/SKILL.md)|`music/scores/*/*.json`、[合成引擎](music/engine.js)、[场景音乐](ui/music.js)、[收藏室](ui/collection.js)|
|成就、获取方式、进度回补、稀有度、唱片徽章、收藏室彩蛋与暗号|[成就手册](achievements/README.md) · [tafang-achievements](.agents/skills/tafang-achievements/SKILL.md)|[JSON 条目](achievements/entries.json)、[条件规则](achievements/conditions.js)、[注册器](achievements/register.cjs)、[运行时](achievements/engine.js)、[展示与队列](ui/achievements.js)|
|关卡尝试次数、首次通关与首次三星|[尝试记录手册](attempts/README.md) · [tafang-attempts](.agents/skills/tafang-attempts/SKILL.md)|[尝试记录引擎](attempts/engine.js)、[开始与结算](ui/app.js)、[结算展示](ui/settlement.js)、[关卡页](ui/pages.js)|
|地图、道路、岛屿、入口、寻路、可建区域|[地图配置](data/config.js) 中的 arena、navigation、approaches、buildable、fits|[场景绘制](ui/scenery.js)、[出怪与分路](systems/battle.js)、[调试布阵](dev/planner.js)|
|地图拖动、缩放、选塔、长按移动|[镜头](ui/camera.js) · [操作](ui/controls.js)|[主界面](ui/app.js)、[横屏交互](ui/mobile.js)、[横屏样式](ui/mobile.css)|
|研究所、符文、怪物情报、结算|[页面入口](ui/app.js) 的 showPage · [页面组件](ui/pages.js)|[页面样式](ui/pages.css)、[基础样式](ui/style.css)、[统计](ui/report.js)、[结算与建议](ui/settlement.js)|
|像素塔、怪物动画、命中特效、残留物|[渲染入口](ui/render.js) · [像素图集](ui/pixel.js) · [怪物绘制](ui/creatures.js)|[通用特效](ui/effects.js)、[天崩](ui/meteor.js)、[蚀骨](ui/miasma.js)、[残留物](ui/remains.js)|
|攻击声、音量、静音、高密度事件限流|[音效合成](ui/sounds.js) · [播放控制](ui/audio.js)|战斗中的 sound 调用及塔配置的 media.sound|
|存档、新建、删除、手动保存与读取|[读写与离线收益](systems/save.js) · [槽位操作](ui/slots.js)|[初始值与迁移](data/config.js) 的 fresh、migrateMaps|
|加载进度、打包、版本、服务器缓存|[加载界面](ui/loading.html) · [打包器](build.cjs)|[Windows 入口](build.cmd)、[版本号](VERSION)、[Nginx 示例](deploy/nginx-game.conf.example)|

## 理解一次战斗

- **加载**。[index.html](index.html) 声明经典脚本的加载顺序，各文件共享全局作用域。新增运行时文件时检查命名冲突、加载顺序和 Node 测试中手动列出的脚本清单。开发版支持直接从本地文件打开。
- **战前**。`p` 是持久化玩家数据，`b` 是本局状态。ui/app.js 的 start 调用 battle 创建路径、塔属性快照和统计行。关卡内部编号从 0 开始，1-10 对应 9，2-1 对应 10。
- **战斗**。tick 推进 step，依次处理持续刷怪、移动、地面效果、阵型、索敌和攻击。检查伤害时沿 resolveVolley 或 impactMeteor 追到 hurt，再检查统计行与 report。模拟器关闭绘制，战斗逻辑需要在无 DOM 环境下运行。
- **结算**。finish 调用 settle 发奖，showSettlement 展示结果，confirmResult 处理后续操作。修复结算时同时验证手动停止、失败、重玩、重载待确认结果，防止重复发奖。

## 后续设计约定

- 保持横屏网页、2D 像素风和战前布阵。默认手形浏览，允许拖动缩放。道路外或可建岛屿上自由布塔。战斗连续出怪，全程可放置，金币、升级和建造额度都在局外处理。
- 优先通过少量共享状态和触发规则产生组合。让克制与配合明显降低通关难度，同时给持续强化留通关路径。关注首轮压力、解锁突破后的优势和章节难度跳跃。
- 胜败均有收益，有伤首通默认领取一半核心，核心凝聚仅提高首次比例。无伤补齐，重复有伤不补领。「永久收益增益」中每兑换 1 核心，通关 4-10 后需 20 万金币，通关 5-10 后需 10 万，全关三星后需 5 万，次数不限。三星看全灭，二星要求基地生命大于 50%，其余胜利一星。修改时同步核对 UI、旧存档和奖励测试。
- 后期关卡单局有数万单位。避免逐帧全场两两比较和重复解析配置。对大范围攻击同时检查性能、实际半径、视觉范围与有效伤害。

## 修改配置与存档

|改动|执行命令|生成文件|
|---|---|---|
|塔、怪物、机制、平衡| `node data/register.cjs` | `data/catalog.js` |
|曲谱、封面元数据| `node music/register.cjs` | `music/catalog.js` |
|成就条目与规则| `node achievements/register.cjs` | `achievements/catalog.js` |
|发行单文件| `node build.cjs` | `dist/无尽守域.html` |

生成文件由脚本写入。修改源文件后同步更新对应目录文件。打包会执行三套注册。新增塔或物种时在 [身份表](data/identity.json) 末尾追加，保留原有 id、legacyId 和顺序，避免塔等级、符文、布阵错位。

存档位于浏览器 localStorage，受来源和本地文件路径影响。用独立测试档验证变更，保留玩家存档。新增持久化字段时检查新档默认值、旧档缺字段、手动回档和多槽隔离。

## 按改动选择验证

下表中的测试名按 `node tests/名称.cjs` 执行。浏览器测试直接使用表内完整命令，默认依赖 Windows 标准路径下的 Google Chrome。调试截图放在项目的 `spin/` 目录。

|改动|检查|
|---|---|
|注册、迁移、扩建|content、capacity。catalog 验证两代曲谱、文档示例、立体声合成与注册。用 `node tests/catalog.cjs --browser` 验证临时曲库打包播放|
|反应、阵型、英雄与烬火|interactions、formation、meteor、lava|
|关卡、地形、成长、经济|terrain、opening、balance。progression 从新档连续推图，耗时较长|
|保持原有数值的重构|parity 默认对照当前 [v0.52 第三章霜寒环境基准](tests/v052-frost-climate.json)，`--previous` 对照 [65% 减速基准](tests/v052-frost-slow65.json)，`--frost-base`、`--starfall`、`--pressure` 与 `--legacy` 对照更早版本。有意调数值时记录预期差异并写新基准，保留旧文件|
|桌面操作、存档、结算| `node tests/browser.cjs` |
|手机横屏、烬火动效| `node tests/browser.cjs --phone`、`node tests/browser.cjs --lava` |
|尝试记录、音效、音乐、成就与收藏室彩蛋| `node tests/attempts.cjs`、`node tests/achievements.cjs`、`node tests/browser.cjs`、`node tests/browser.cjs --audio`、`node tests/browser.cjs --music`。打包后加 `--single` 复查正式版解锁|
|发行包与加载进度|先打包，再运行 `node tests/browser.cjs --single` 和 `node tests/browser.cjs --loading` |

### 调平衡时的最小对照实验

```powershell
New-Item -ItemType Directory -Force spin | Out-Null
node balance/simulator.cjs --stage 1-3 --seed 41 --output spin/before.json
# 修改一项配置后，保持关卡、阵容和种子一致
node balance/simulator.cjs --stage 1-3 --seed 41 --compare spin/before.json
node balance/simulator.cjs --progress --stage 1-10
```

前两次是独立沙盒，最后一次从新档按实际收益推图。观察失败次数、漏怪、金币、核心、分塔输出与峰值在场单位。历史结果见 [v0.46 验证记录](balance/v0.46.md)，实际设备流畅度还需在浏览器检查。

## 变更约束与验收

1. **保护工作区**。先看 git status、最近提交与相关 diff。区分已有修改和本轮修改。未经明确授权不丢弃、覆盖或提交别人的修改。获准提交时按功能拆分，提交前核对暂存清单、生成文件与 git diff --check。
2. **按能力配置**。新增可复用机制时用配置字段决定启用条件，禁止用 legacyId 列表给新能力开白名单。特殊英雄脚本和旧档迁移可保留身份判断并说明用途。同步维护注册校验、界面文案、模块手册和正反例测试。检查新增字段缺失、非法值和不同塔复用。
3. **经济闭环**。调整货币或升级前列出有限总产出、必需与可选消耗、误投后的恢复路径。核心金额统一经 coreAmount 保留三位小数。验证首次有伤、调整增益后有伤重玩、无伤补差、失败、旧档重载、余额不足及兑换门槛。运行 node balance/budget.cjs 复核预算。
4. **高密度战斗**。静态派生属性在加载时预计算。逐命中与逐单位循环禁止重复复制配置对象或全场嵌套扫描。新增光环或范围效果需验证同源叠加、失效、免疫与统计归属，检查后期密集关卡。
5. **防止回归掩盖问题**。禁止为通过测试而删除断言、放宽阈值或覆盖历史基准。主动改平衡时先保留旧报告，用同种子、同阵容复测。新基准需独立命名并写明变更原因和影响。历史差异计数不等于通过验证。
6. **分开评价体验和通关**。默认推图单关最多 8 次，超过 6 次单列警告。运行 node tests/progression.cjs --strict 将体验警告视为失败。变更阈值需单独说明依据。报告列明测试的实际范围，禁止用旧报告代替本次结果。

## 发布与交接

双击 build.cmd 可查看或修改版本号，非交互构建使用 `node build.cjs`。发行包内联资源，排除 dev 目录中的推荐布阵和调试音乐功能。修改加载动画或图集时，检查 build.cjs 提取绘制代码的边界及离线打开效果。

交接时列出改动入口、版本与产物、实际执行的测试、已知限制。新增模块或测试命令时同步更新本索引，具体字段和示例放进相应模块手册。
