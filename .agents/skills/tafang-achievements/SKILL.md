---
name: tafang-achievements
description: 为《无尽守域》新增或调整成就、宝开语文案、获取时间与展示排序、事件触发、隐藏条件、像素唱片徽章、稀有度提示音、音乐收藏室暗号及其存档与回档规则。
---

# 无尽守域 · 成就

先读 [成就手册](../../../achievements/README.md)，核对现有条目、触发入口和测试。涉及收藏曲时同时看 [音乐手册](../../../music/README.md)。

- 人工维护的成就数据放在 `achievements/entries.json` 顶层数组，一个对象一个成就，包含稳定 id、事件、稀有度、隐藏属性、文案、获取方式和独立图标。图标使用 64 × 64 路径，在小尺寸复核轮廓。四档依次为普通、稀有、珍藏和史诗。不要手改生成文件 `achievements/catalog.js`。
- 条件函数放在 `achievements/conditions.js` 的规则注册表，JSON 只写 `rule: { type, ...参数 }`。修改 JSON 或规则后运行 `node achievements/register.cjs`，由 `model.js` 和注册器校验字段、规则类型、参数以及重复 id。浏览器依次加载 `conditions.js`、`model.js`、`catalog.js`、`engine.js`，`build.cjs` 打包时自动注册。现有规则：`stageCleared` 只用于 progress，`attemptsWithoutClear` 只用于 settlement。
- 每个条目必须填写 `acquisition: { type, text }`。`type` 只允许 `event`、`progress`、`settlement`；`text` 是玩家可见的获取方式，只在已获得详情展示，获得前尤其是隐藏成就不泄露。注册校验拒绝空文案、非法类型和不匹配的触发配置。
- 三种获取方式：`event` 由 `grantAchievements(event, context)` 实时触发；`progress` 必须有 `progress: { order, when }` 并由旧档分批回补；`settlement` 的 event 必须是 `battle.settled` 且必须提供 `check(player, context, now)`。`award` 与 `grantAchievements` 都接受 context，先过 check 再发放。结算上下文来自 finish 写完尝试后的 n、win、manual、hp、stars、attempt、firstClear、kills、leaks、total、elite、boss、towers、report、payout、result；check 保持只读，不直接改奖励或存档。现有 `try-again` 检查 `attempt>=6 && !win && !player.wins.includes(n)`，只有同关至少六次仍未通关才解锁，不能把已经通关后的重玩算作失败。
- 文案使用「宝开语」：像《植物大战僵尸》图鉴那样一本正经地冷面胡说——官方喜报、颁奖词、统计或声明口吻，具体到离谱的细节，末尾克制补刀，也可以拿读档、重试、重复通关打破第四面墙。现用范例：「喜报！勇者终于通关了 1-1」／获取方式「首次通关 1-1。旧存档已有通关进度时会在进入游戏后自动补领。」；「不要打破第四面墙！你这小聪明鬼！」／获取方式「在音乐收藏室连续点击唱片三次，打开隐藏控制台。」。获取方式与描述分开，改写时不改稳定 id 或获取时间。
- 解锁时机与展示必须一致：first-clear 在 `hidden:true` 下由通关 1-1 的 `stage.firstCleared` 解锁，新档的 `p.achievements` 必须为空，成就页只显示隐藏占位「尚未发现」，不得提前出现喜报标题、描述、获取时间，也不能点开详情；通关解锁后才显示标题并允许查看详情。只有已获得卡片可用，未获得（包括非隐藏）卡片一律禁用。玩家说明（根 README）不要剧透隐藏成就文案，详细范例放本 skill 和成就手册。
- 条件满足时调用 ui/achievements.js 的 grantAchievements，只传事件名。右上角的独立奖杯提示显示 2 秒，不抢焦点。主导航「我的成就」使用 showPage(9)，点卡片才展示详情。避免在绘制中重复触发。检查重入、未达条件、同一事件多项解锁和隐藏内容泄露。
- 进度成就在 JSON 中用 `progress: { order, rule }` 声明，注册时编译为幂等只读的 `when(player)`；通关规则用 `{ "type": "stageCleared", "stage": "1-1" }`，同时兼容 `wins` 与 `best`。进入游戏及 resumeSlot 后由 `reconcileAchievements()` 回补；`checkProgress` 每批检查 2 项并用 setTimeout 让出主线程。事件型隐藏成就不要加 progress。补领时间使用实际补领时刻，重复检查不改时间。
- 尝试类规则读取结算上下文的 `attempt`；现有 `attemptsWithoutClear` 的 `min: 6` 只在同关至少六次且当前和历史均未通关时成立，已经通关后的重玩不能算失败。legacy 条目不得满足低次数挑战。结算调用 `attemptBook.finish` 后再调用 `reconcileAchievements()`，详情见 [tafang-attempts](../tafang-attempts/SKILL.md)。
- 提示队列逐项串行：每项显示 2 秒，隐藏后间隔 1 秒再弹下一项。切档、新建、回档、删除调用 `clearAwardNotices()`，必须同时取消提示计时器、间隔计时器和未完成的分批检查。测试新增多项进度成就，验证主线程在首次调度前不被同步阻塞、弹出顺序、间隔、切档取消和回档后可重新领取。
- 获取时间：achievementBook.award(player,event,now) 在解锁时写入 p.achievementTimes[id]（毫秒时间戳，默认 Date.now()，测试可传固定值）；重复发放不刷新时间。旧档已有成就但没有时间时显示「获取时间：未记录」，不伪造。卡片和详情显示本地时间「获取时间：YYYY-MM-DD HH:mm:ss」，未获得的不显示，2 秒解锁提示不带时间。
- 展示排序：页面用 achievementBook.ordered(p.achievementTimes)，先按稀有度降序「史诗 > 珍藏 > 稀有 > 普通」，稀有度优先级高于获取时间；同稀有度按获取时间倒序（新获得在前）。没有时间的未获得或旧档条目排在同稀有度有时间条目之后，其余按 JSON 数组定义顺序。改动排序时同时验证稀有度压过时间、同档时间倒序、无时间/同时间稳定排序。
- 解锁状态与获取时间跟随玩家存档。检查 data/config.js 新档 achievements 为 []、achievementTimes 为 {} 及迁移（只保留已获得成就的正有限数字时间）；检查手动读档会同时回退成就、时间和提示队列、切槽互不继承。新增暗号用 ui/collection.js 的 recordCodes 白名单，保持音乐收藏与关卡通关独立。结算成就必须验证 check 条件通过才发放、未通过不写存档，详情显示自己的获取方式，未获得卡片不泄露。
- 提示音走界面音量。检查静音、相邻稀有度的节奏与响度、重复获得不重播。执行 `node achievements/register.cjs`、`node tests/achievements.cjs`、`node tests/browser.cjs --music` 和 `node tests/browser.cjs --audio`。发布时打包并加 --single 复查。
- 同步更新成就手册 achievements/README.md，写清 JSON 配置、规则注册、进度回补、分批非阻塞检查、串行提示与切档取消、排序与时间规则、宝开语范例；玩家说明避免泄露隐藏暗号。
