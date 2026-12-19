# 无尽守域 · 成就与收藏室彩蛋

玩家从主导航「★ 我的成就」进入独立页面（showPage(9)），查看当前档位的进度和全部成就。隐藏成就获得前只显示问号唱片。点击已获得的卡片打开详情，展示徽章、名称、稀有度、description、获取方式和获取时间。关闭详情后保留列表。

## JSON 配置与注册

全部成就条目放在 [entries.json](entries.json) 的顶层数组中，一个文件即可浏览和调整所有文案、稀有度、图标与条件参数。JSON 不保存函数，条件由 [conditions.js](conditions.js) 的规则注册表按 `rule.type` 编译：

|文件|职责|
|---|---|
|`entries.json`|人工维护的稳定 id、展示数据、图标、获取方式和规则参数|
|`conditions.js`|可复用条件规则，如 `stageCleared`、`attemptsWithoutClear`|
|`model.js`|浏览器与 Node 共用的字段校验和规则编译|
|`register.cjs`|读取 JSON、验证条件并生成浏览器曲目式目录 `catalog.js`|
|`catalog.js`|自动生成，供 `index.html` 和打包器加载，不要手改|
|`engine.js`|运行时索引、获取时间、事件发放、进度回补和排序|

修改 `entries.json` 或条件定义后运行 `node achievements/register.cjs`，再刷新开发页。打包时 `build.cjs` 会自动注册并校验，生成的 `catalog.js` 随源码保存。`index.html` 依次加载 `conditions.js`、`model.js`、`catalog.js`、`engine.js`。新条件先加入 `conditions.js` 的规则表并注明允许的 `kind`，再在 JSON 中引用类型和参数。

## 获取方式框架

每个成就条目必须声明 `acquisition: { type, text }`。`text` 是面向玩家的获取方式说明，显示在已获得成就详情中，获得前尤其是隐藏成就不展示，避免剧透。注册校验要求 `text` 非空且不含 HTML 特殊字符。框架支持三种获取方式：

|type|触发模型|定义方式|例子|
|---|---|---|---|
|`event`|实时事件通知|`event` 为事件名，界面调用 `grantAchievements(event, context)`|收藏室隐藏暗号 `fourth-wall`|
|`progress`|存档进度回补|声明 `progress: { order, rule }`，规则编译为 `when(player)`，进入游戏或切档后异步分批检查|首次通关 1-1 的 `first-clear`|
|`settlement`|战斗结算条件|`event` 固定为 `battle.settled`，必须提供 `rule`，规则编译为 `check(player, context, now)`|单关 6 次未通关的 `try-again`|

结算上下文由 `ui/app.js` 的 `finish()` 提供：`n` 为关卡内部索引，`win`、`manual`、`hp`、`stars`、`attempt`、`firstClear`、`kills`、`leaks`、`total`、`elite`、`boss`、`towers`（去重后的塔 id 数组）、`report`、`payout` 和 `result`。规则函数只读这些数据和玩家状态，返回布尔值决定是否发放。`award(player, event, now, context)` 会先调用编译后的 `check`；`progress` 使用编译后的 `when`。JSON 中出现未知 `rule.type`、规则 `kind` 错配、无效参数、重复 id、非法图标或获取方式与触发配置不匹配时，注册器和浏览器载入都会拒绝。

现有成就的获取方式说明：

- `first-clear`：`acquisition.type = 'progress'`，文案为「首次通关 1-1。旧存档已有通关进度时会在进入游戏后自动补领。」
- `fourth-wall`：`acquisition.type = 'event'`，文案为「在音乐收藏室连续点击唱片三次，打开隐藏控制台。」
- `try-again`：`acquisition.type = 'settlement'`，文案为「在同一关卡累计尝试 6 次及以上仍未通关，失败、重试和手动停止均计入。」。

新增结算成就示例，未加入正式条目：

```json
{
  "id": "single-style-boss",
  "event": "battle.settled",
  "rank": "rare",
  "hidden": false,
  "acquisition": {
    "type": "settlement",
    "text": "只使用一种防御塔通关任意章节末关。"
  },
  "rule": {
    "type": "singleTowerBoss"
  },
  "title": "一招鲜",
  "description": "勇者认为，塔多容易乱。",
  "icon": {
    "color": "#153958",
    "paths": [
      {"fill": "#ffe3a2", "d": "M28 12H48V24H36V46H30V52H16V46H12V38H18V34H28Z"}
    ]
  }
}
```

上面的 `singleTowerBoss` 是假想规则，加入正式文件前需要先在 `conditions.js` 注册同名 `settlement` 规则并补测试。

## 进度成就与旧档回补

成就条目可以声明 `progress: { order, rule }`，将持久化进度映射为可补领的成就。`order` 是回补与弹出顺序，小的在前；相同顺序保持 JSON 数组定义顺序。注册时 `conditions.compileRule()` 把 `rule` 编译成运行时 `when(player)`，条件只读玩家数据并返回布尔值。`stageCleared` 规则同时兼容 `wins` 与 `best`，避免修改存档或依赖界面状态。没有 `progress` 的条目只由事件或结算发放，例如收藏室暗号 `fourth-wall` 不应因旧档通关而补发。

进入游戏以及切换到存档、新建、删除后加载、读取手动存档点时，都会调用 `reconcileAchievements()`。它通过 `achievementBook.checkProgress(player, offset, limit, now)` 分批检查，每批最多 2 项，用 `setTimeout(..., 0)` 让出主线程，不忙等也不创建 Worker。发现满足条件且尚未拥有的条目后按批写入存档并加入提示队列，发放时间记录为实际补领时的 `Date.now()`，无法追溯当年的通关时刻。同一成就重复检查不会重复发放或刷新时间。

进度成就已经按定义顺序全部写入存档后，右上角提示仍逐项播放：每项显示 2000 毫秒，隐藏后留出 1000 毫秒间隔再显示下一项，避免多项旧档进度连续叠弹。切换存档或读取存档点调用 `clearAwardNotices()`，同时清除未播队列、取消两个提示计时器和未完成的分批检查，防止旧档提示串到新档。回档后重新满足进度条件时，会重新解锁并记录新的补领时间。

例如后续新增 1-10、2-10、3-10 里程碑时，在 entries.json 中分别添加 `progress: { "order": 9, "rule": { "type": "stageCleared", "stage": "1-10" } }` 等条件即可。旧档通关到 3-1 时，1-1、1-10、2-10 会按顺序补领；3-10 尚不满足，不会提前发放。不要把这些条件塞进绘制循环或通关事件里逐帧扫描。

基于尝试次数的成就用 `attemptBook.get(player, n)` 读取该关的 `total`、`clear`、`threeStar` 与 `legacy`。例如首次通关不超过三次可检查 `record?.clear != null && record.clear <= 3`。结算写入尝试记录后会再次调度 `reconcileAchievements()`，新成就可在当前局弹出。`legacy:true` 的旧档关卡历史不明，不能触发低尝试次数成就。

## 展示、排序与获取时间

- 页面的成就卡片按稀有度降序排列：史诗 > 珍藏 > 稀有 > 普通，**稀有度优先级高于获取时间**。同一稀有度内按获取时间倒序，最新获得的在前；没有获取时间的未获得或旧档条目排在同档有时间条目的后面；仍相同则保持 entries 的定义顺序。规则由 achievements/engine.js 的 `achievementBook.ordered(times)` 实现，ui/achievements.js 的 `renderAchievements()` 必须使用它的结果。
- 已获得成就的卡片和详情显示浏览器本地时间 `获取时间：YYYY-MM-DD HH:mm:ss`，未获得的条目不显示时间。只有已获得的条目可点开详情，未获得（包括非隐藏）的卡片一律禁用，避免把解锁后才该出现的文案提前展示给新档。旧档中已经获得但没有时间记录的成就保留已获得状态，显示 `获取时间：未记录`，不要伪造时间。右上角 2 秒解锁提示只展示名称，不展示时间。
- `achievementBook.award(player,event,now,context)` 先检查可选 `check(player,context,now)`，再把 `now`（默认 `Date.now()`）写入 `p.achievementTimes[id]`；同一成就重复发放不更新最早获取时间。`ui/achievements.js` 的 `grantAchievements(event,context)` 负责实时事件和结算事件发放并保存，`reconcileAchievements()` 负责进度补领。`finish()` 在写完尝试记录后调用 `grantAchievements('battle.settled', settlementResult)`。

## 通关 1-1

普通成就「喜报！勇者终于通关了 1-1」（`first-clear`）由 `stage.firstCleared` 事件发放，`hidden:true`。**新档不能拥有或显示这个成就**：`p.achievements` 为空，成就页只显示问号唱片与「尚未发现」，不显示喜报标题、详情或获取时间，卡片禁用。非手动提前结算地通关第一关（`b.n===0`）后，在结算弹窗显示后调用 `grantAchievements`，让奖杯提示叠在结算弹窗上方且不接管焦点；这时才显示喜报标题并允许打开详情。失败、手动停止、演示模式和其他关卡不会触发；重复通关不会再次提示、改写获取时间或写入重复 id。

详情文案为「翡翠林地冒险者工会已经颁发『村口最强勇者』称号！至于为什么S/L了好多次，那那....勇者大人一定有他自己的理由！」。第一关按设定本来就会让新勇者卡很多次，用 S/L（存档/读档重试）的自嘲写出打破第四面墙的效果；获得时也确实记录了首次通关那一刻。

## 重复尝试仍被关在门外

稀有成就「再试一次，再试一次就好……」（`try-again`）通过 `settlement` 获取方式发放。JSON 中的 `rule: { "type": "attemptsWithoutClear", "min": 6 }` 由条件注册表编译，要求当前关卡在本局结算前尚未通关、累计尝试序号至少为 6，且本局不是胜利。第 5 次失败不触发，第 6 次刚好通关也不触发，已经通关后的重复刷图不会触发，手动停止则按一次未通关尝试计入。

描述文案为「勇者已经第六次回到同一关，并且依然没有通关。冒险者工会坚持称之为『战术复盘』，前线小怪更愿意称之为『回城补给路线』。」。它用一本正经的官腔给反复失败找台阶，与标题的自我安慰形成呼应。图标是带冰蓝玻璃与金色沙粒的像素沙漏，表示时间与再次尝试。

## 文案：宝开语

成就文案采用《植物大战僵尸》图鉴式的「宝开语」：一本正经的冷面幽默，不卖萌、不堆网络热词。常用官方喜报、颁奖词、人物小传或产品说明的口吻，把荒谬的事写成正式制度、精确统计或当事人声明；前面煞有介事，最后用一句克制的补刀收住，也可以突然点破读档、重试、重复通关等游戏机制来打破第四面墙。世界是诙谐搞笑的剑与魔法，词库围绕勇者、冒险者工会、法杖、村口、史莱姆、S/L 等展开。

现用范例：

- 普通成就「喜报！勇者终于通关了 1-1」：「翡翠林地冒险者工会已经颁发『村口最强勇者』称号！至于为什么S/L了好多次，那那....勇者大人一定有他自己的理由！」
- 史诗隐藏成就「不要打破第四面墙！你这小聪明鬼！」：「哦不不不不，你怎么知道这里有作弊码！」

改写文案时保留成就 id 和事件，不改其他成就的获取时间；新增条目请先读上面的风格再按「新增成就」接入。

## 第一个隐藏成就

弹窗里的小怪与图鉴共用 12 帧像素图集和 70 毫秒刷新周期。每次打开时选定一个物种，等待输入和回复时持续播放，关闭弹窗或切到后台时停止绘制。

暗号错误时小怪改口说「哈！」，输入和确认按钮暂时禁用，1.5 秒后自动关闭控制台。提前关闭再打开时恢复开场对白并取消旧计时，收藏室播放状态保持不变。

在音乐收藏室的唱片上连续点击三次，第一次到第三次最多 3000 毫秒。点其他控件或离开页面会中断计数。点击区域覆盖唱片、封面和中心轴，键盘可聚焦唱片后按空格或回车。

每次打开暗号框都从普通怪物图集中随机选一个角色，说「哦不！你不应该来到这里的！」。首次打开时获得史诗成就「不要打破第四面墙！你这小聪明鬼！」，不要求输入暗号。解锁通知在右上角独立显示 2 秒，不接管输入焦点。重复打开不会重播。成就详情文案为「哦不不不不，你怎么知道这里有作弊码！」。

输入 `music` 后回车或点确认，当前存档的所有曲目均可点播，包含片尾曲。此前已试听、折叠的专辑和暂停状态不影响解锁。暗号忽略首尾空格及大小写。弹窗可用 Esc 或关闭按钮退出。

解锁只设置 `p.allMusic`，无关通关、星级、奖励和片尾演出。开发版原本允许试听全部曲目，验证时观察「已收藏」计数，并在发行包里核对按钮可用性。第二个暗号尚未定义。新增时在 [recordCodes](../ui/collection.js) 的 Map 加入小写键和处理函数，由表单统一保存和反馈。输入只能选择已注册的处理函数。

## 新增成就

1. 在 [entries.json](entries.json) 的数组中增加独立对象，并填写 `acquisition`。id 是存档键，发布后保留原值，展示名和事件名可独立修改。多个成就可以共用事件或结算事件。数组顺序兼作同条件顺序。
2. 根据获取方式选择触发：`event` 在界面层调用 `grantAchievements('事件名', context)`，`settlement` 在 `rule` 中引用已注册的结算规则并由 `finish()` 传入本局上下文，`progress` 在 `progress.rule` 中引用进度规则并由旧档回补分批检查。需要新条件时先在 `conditions.js` 注册并校验参数，再在 JSON 中引用。
3. 运行 `node achievements/register.cjs` 更新 `catalog.js`。模型校验失败时不会写入坏目录。提示使用独立手动 popover，多项成就排队展示，切换或回退存档清空队列。避免在绘制循环触发。
4. [ui/achievements.js](../ui/achievements.js) 只为本次新获得的条目绘制卡片、播放提示音并保存。无 DOM 逻辑可直接调用 `achievementBook.award(player,event,now,context)`，返回新获得的条目数组；`now` 为毫秒时间戳，省略取 `Date.now()`，测试可传入固定值。已有成就时该函数直接返回空数组，不要再用同一事件二次发放。
5. 运行 `node tests/achievements.cjs` 和对应浏览器测试，刷新开发版验证，再执行 `node build.cjs`。打包时自动重新注册成就。

以下是格式示例，未加入正式成就。

```json
{
  "id": "sample-note",
  "event": "example.noteFound",
  "rank": "rare",
  "hidden": false,
  "acquisition": {"type": "event", "text": "在示例中找到一枚音符。"},
  "title": "第一枚音符",
  "description": "在示例中找到一枚音符。",
  "icon": {
    "color": "#153958",
    "paths": [
      {"fill": "#ffe3a2", "d": "M28 12H48V24H36V46H30V52H16V46H12V38H18V34H28Z"}
    ]
  }
}
```

### 唱片图标

沿用音乐唱片的 64 × 64 坐标系。底色 color、图层 fill 使用六位十六进制色值。paths 按数组顺序叠放，路径从 M 起笔，支持 M、L、H、V、Z 及相对坐标命令。边缘会被圆形裁切。外圈和唱片纹理由 [ui/pages.css](../ui/pages.css) 绘制。图案中心不放轴，适合画眼睛和表情。检查桌面 68 像素和短屏 46 像素下是否可辨认。

### 稀有度与提示音

|rank|稀有度|音符数|音间隔|合成增益|
|---|---|---:|---:|---:|
|common|普通|2|105 ms|0.13|
|rare|稀有|3|85 ms|0.16|
|collectible|珍藏|4|70 ms|0.19|
|epic|史诗|5|55 ms|0.22|

频率与节奏在 ranks 配置。[ui/sounds.js](../ui/sounds.js) 合成短钟声，[ui/audio.js](../ui/audio.js) 通过界面音量播放，同次多项解锁依次响起。主音量、界面音量、全局静音和后台静音均生效。合成增益是相对值，实际响度还受设备和压缩器影响。

## 存档与验证

`p.achievements` 保存已获得的字符串 id，`p.achievementTimes` 是以成就 id 为键、获取时 `Date.now()` 毫秒时间戳为值的对象，`p.allMusic` 是独立布尔值。新档默认空数组、空对象和 false；旧档经 [fresh 和 migrateMaps](../data/config.js) 补齐：保留已有字符串 id，只保留属于已获得成就的正有限数字时间，损坏或多余的时间清除，旧档缺失的时间不补造。手动读档会一并回退成就与时间，换槽互不继承。读回解锁前的进度后可以重新发现，并获得新的获取时间。不要用全局 localStorage 开关或伪造 wins 代替。

- `node tests/achievements.cjs` 验证进度条件、`wins`/`best` 回补、批次顺序、去重及事件成就不会误补领。
- `node tests/browser.cjs --music` 验证新档成就页为 0/3（两个隐藏占位、一个可见未获得卡片）、所有未获得卡片禁用，以及旧档启动补领、分批让出主线程、每项 2 秒加 1 秒间隔的串行提示和切档取消队列；同时覆盖超时、中断、离开重进、首次与重复触发、图标隐藏、暗号、回车、旧档、换槽和回档，并检查获取方式详情、获取时间记录、稀有度优先于时间的排序、同稀有度时间倒序、重复通关不改时间及旧档缺失时间显示「未记录」。
- `node tests/achievements.cjs` 验证重复尝试成就只在第 6 次及以上仍未通关时发放，已经通关、第 6 次刚好通关或重复结算均不误发。
- `node tests/browser.cjs` 验证通关 1-1 自动解锁、失败与手动停止不触发、其他关卡不触发、重复通关不重播、刷新保留与存档点回退，以及奖杯提示在解锁后才显示新的喜报标题。
- `node tests/browser.cjs --audio` 验证四档声音能量递增、节奏加快、静音和战斗音效限流。
- 打包后运行 `node tests/browser.cjs --single --music`、`node tests/browser.cjs --single --audio` 和 `node tests/browser.cjs --loading`。浏览器测试使用独立临时存档。
