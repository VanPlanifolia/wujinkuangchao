# 无尽守域 · 音乐制作与注册指南

ChipMusic 同时支持两代 JSON 曲谱，沿用同一套注册器、收藏室和场景切换。

- 本页的八格谱适合传统芯片音乐。省略 `version` 或填写 `1`，原曲无需迁移。
- [多轨手册](multitrack.md) 介绍 `version: 2` 的十六分音符、半音、鼓组、滑音与立体声混音，有可直接注册的示例。参考作品包括舒缓的 [《茉莉》](scores/chapter-1/jasmine-in-formation.json) 和首领曲 [《破阵曲 · 终焉》](scores/chapter-5/siegebreaker-finale.json)。
- 通用字段包括 key、order、name、origin、scene、unlockAfter、cover、bpm。下文的 root、mode、style、voice、bass、answer、backing、doubleLong、chords 和顶层 bars 仅用于八格谱。

从项目根目录运行下文命令。需要 Node.js，无需 npm 依赖。其他 agent 接手作曲时，先读这份文件，再参考 [远方的灯火](scores/theme/lanterns.json) 和 [终焉熔心](scores/chapter-5/molten-heart.json)。

## 专辑归档

主题曲放入 `music/scores/theme/`，各章布阵曲、章节曲和对应首领曲放入 `chapter-1/` 至 `chapter-5/`。无场景的收藏曲可放入任一专辑。注册时根据目录生成 album，旧版根目录文件按场景归类。曲目顺序由 order 决定，收藏进度按当前存档的 unlockAfter 条件统计。

## 新增一首收藏室曲目

1. 在 `music/scores/chapter-1/` 新建 UTF-8 文件 `moon-bridge.json`，复制下面完整示例。使用标准 JSON，不能有注释和尾随逗号。
2. 修改唯一的 `key`、曲名、场景说明、封面、和弦与小节。仅用于收藏室的曲目保持 `scene: null`。文件名推荐与 key 相同。
3. 在项目根目录运行 `node music/register.cjs`。成功后刷新或双击 `index.html`，进入音乐收藏室试听。调试模式开放所有曲目。
4. 运行 `node build.cjs`，或双击 `build.cmd`。打包会自动重新注册。打开 `dist/无尽守域.html` 验证正式解锁规则。
5. 一并保留 JSON 和生成的 `music/catalog.js`。不要手改曲库缓存。删除、重命名和修改 JSON 后也要重新注册。正式部署只需要打包后的 HTML。

示例《月桥》是 4 小节的练习曲，在 1-3 通关后收藏。该示例不随游戏默认发行。

```json
{
  "key": "moon-bridge",
  "order": 100,
  "name": "月桥",
  "origin": "夜间小品",
  "scene": null,
  "unlockAfter": "1-3",
  "cover": {
    "color": "#779dc4",
    "paths": [
      {"fill":"#fff2bc","d":"M20 9H35V13H27V22H36V26H20Z"},
      {"fill":"#142e4b","d":"M0 44H14V39H24V35H40V39H50V44H64V64H0Z"},
      {"fill":"#a8e1dd","d":"M13 49H44V51H13ZM26 54H50V56H26Z"}
    ]
  },
  "bpm": 84,
  "root": 62,
  "mode": "major",
  "style": "calm",
  "voice": 0,
  "bass": "0...4...",
  "doubleLong": false,
  "chords": "1451",
  "bars": [
    "1-3-5-3-",
    "4--.6-4-",
    "5-7-9-2-",
    "1-----.."
  ]
}
```

## 从旋律写成曲谱

每小节 4/4 拍，固定八格，一格八分音符，时长为 30 / BPM 秒。每小节独立解析。重复播放时伴奏每轮交替变奏，唱片进度按一轮谱面计算，秒数为小节数 × 240 / BPM。

| 格子 | 含义 |
|---|---|
| 0 | 主旋律的低八度第 7 级，低音型中的 0 仍为和弦根音 |
| 1 到 7 | 当前调式的第 1 到第 7 级 |
| 8、9 | 高八度的第 1、2 级 |
| - | 延长前音一格。不能在开头或休止后使用，不能跨小节连音 |
| . | 休止一格 |

例如 `1-3-5-3-` 是四个四分音符。D 大调中依次为 D4、F♯4、A4、F♯4。`4--.6-4-` 是附点四分音符、八分休止、两个四分音符。每小节对应 `chords` 中一个数字，示例的 1451 对应 D、G、A、D。引擎会依照和弦根音生成低音和分解和弦。

建议先写 4 小节主题，再写 4 小节回应。强拍优先用和弦音，弱拍填经过音。布阵曲可从 68–82 BPM 开始，长音之间留休止。首领曲沿用同章主音和 BPM，通过小调、短音和密集低音增加紧张感。同 BPM 转场会对齐下一拍，并用至少 2.4 秒交叉淡入淡出。不同 BPM 使用约 1.8 秒淡变。检查最后一小节接回开头是否自然。

## 字段约定

| 字段 | 规则 |
|---|---|
| key | 唯一稳定标识，匹配 `^[a-z][a-z0-9-]*$`。不要依赖运行时数组下标 |
| order | 非负整数，越小越靠前，默认 9999。同序按 key 排列 |
| name、origin | 标题和唱片副标题。非空，不使用 <、> 或 & |
| scene | 留空或 null 为收藏曲。其他值指定自动播放场景，见下表 |
| unlockAfter | null 或省略表示默认收藏。否则使用 1-1 到 5-10 的关卡编号。仅影响收藏室，战斗照常播放 |
| cover | 圆形封面底色和图层，见下节 |
| bpm | 每分钟四分音符数，40 到 240 |
| root | MIDI 主音整数 36 到 84，60 为 C4，62 为 D4，69 为 A4 |
| mode | major 大调、minor 自然小调、dorian 多利亚、mix 混合利底亚、sand 异域音阶。sand 半音偏移为 0、1、4、5、7、8、10 |
| style | calm 柔和无鼓，normal 动态节奏（默认），intense 密集鼓点。与场景解耦 |
| voice | 主旋律脉冲占空比，0 为 50%，1 为 25%，2 为 37.5%（默认） |
| bass | 每小节重复的八格低音型，默认 `0..4.02.`。数字 0–9 为相对和弦根音的音阶位移，0 是根音，4 是五度，点表示不触发 |
| answer | 可选的低八度脉冲波回应声部，格式及小节数与 bars 一致，休止一小节写 `........`。参考 [片尾曲](scores/theme/farewell.json) |
| backing | 可选，每小节一个 0 到 1 的数值，控制低音和分解和弦音量，不改变主旋律和回应声部 |
| doubleLong | 布尔值，默认 false。true 时每轮对至少三格的长音追加低八度回声。false 时隔轮追加 |
| chords | 只含 1–7 的字符串，每小节一个根音，长度等于 bars 数量 |
| bars | 非空字符串数组，每个元素恰好八格，不含空格 |

### 场景与解锁

收藏室还支持当前存档独立的全曲解锁。触发、成就和回档规则见 [成就与彩蛋手册](../achievements/README.md)。开发版试听权限与正式收藏进度分别由 recordOpen 和 recordCollected 判定。

| scene | 用途 |
|---|---|
| ending | 最终关胜利结算，放在 theme，通关 5-10 解锁 |
| loading、home | 加载曲、主菜单曲，各需一首，必须默认收藏 |
| formation-1 到 formation-5 | 每章一首。仅第一章《茉莉》与加载曲、主菜单曲默认收藏。第二至第五章布阵曲依次在通关 1-10、2-10、3-10、4-10 后收藏 |
| chapter-1 到 chapter-5 | 第一至第五章常规曲，各需一首 |
| boss-1 到 boss-5 | 第一至第五章首领曲，各需一首 |
| null | 不参与自动切歌，数量不限 |

替换某章音乐时，先把旧曲的 scene 改为 null，再把这个位置交给新曲。这样旧曲仍可收藏。一个自动场景只能绑定一首。各章布阵曲使用 `formation-1` 至 `formation-5`，放在对应章节专辑中。章节末关解锁写成 `"unlockAfter": "2-10"`。如果游戏以后增加章节，同步更新 `register.cjs` 中的场景和关卡范围、游戏章节配置及相应测试。

### 唱片图片

`cover.color` 是六位十六进制底色。`cover.paths` 为按绘制顺序排列的 SVG 路径数组，至少一层。每层提供六位色值 `fill` 和路径字符串 `d`。坐标系为 64 × 64，中心在 (32,32)，外侧会被圆形裁剪，中间会被唱针轴遮挡。可使用像素风的 M、H、V、L、Z 命令，或从矢量编辑器取路径。只放路径数据，不能放完整 SVG、脚本或外链。注册器检查颜色及命令字符，路径造型仍需在收藏室查看。

## 独立复用播放器

`music/engine.js` 不依赖塔防、存档、DOM 或游戏设置。浏览器使用经典 script 加载后即可取得 ChipMusic。以下示例把生成的游戏曲库作为输入，也可用自己的 JSON 对象数组替代 gameScores。独立项目只用合成器时不需要游戏场景、封面和解锁字段。

```html
<script src="music/engine.js"></script>
<script src="music/catalog.js"></script>
<button id="play">播放</button><button id="pause">暂停或继续</button>
<script>
const library = ChipMusic.register(gameScores)
const player = ChipMusic.createPlayer(library)
document.getElementById('play').onclick = () => {
  player.setVolume(0.3)
  player.unlock()
  player.pause(false)
  player.play('lanterns')
}
document.getElementById('pause').onclick = () => player.pause(!player.paused)
</script>
```

- `ChipMusic.compile(score)` 校验并返回带 scale、duration 的曲谱。`ChipMusic.register(scores)` 返回有序的 songs 和 get(key)。Node.js 可通过 `require('./music/engine.js')` 使用这两个接口。
- `player.play(key)` 循环播放并自动转场，重复选择同曲不会重置。首次播放需用户点击。暂停用 pause(true)，继续用 pause(false)。
- `player.layers(intensity, quiet, alarm)` 控制强度 0–1、舒缓级别 0–3、低音预警布尔值。setVolume 接受 0–1。accent() 短时压低音量，signal([440,660]) 播放提示音。
- `player.current` 返回当前曲谱，elapsed 返回播放秒数。进度用 elapsed % current.duration。播放器不提供快进接口。结束使用后调用 dispose() 释放时钟与音频上下文。
- 浏览器可用 `await ChipMusic.render(library, 'lanterns', 8, 24000)` 在内存中合成前 8 秒，返回 AudioBuffer。旧谱为单声道，多轨谱为双声道。实时播放使用 Web Audio，多轨谱还可以在 Node.js 中用 `ChipMusic.stereo` 检查音频数据。
- `ui/music.js` 处理游戏场景、音量、挂机及首领事件，`ui/collection.js` 负责封面和收藏规则。新增普通收藏曲无需修改这些文件。

## 交付检查

```powershell
node music/register.cjs
node tests/catalog.cjs --browser
node tests/browser.cjs --music
node build.cjs
node tests/browser.cjs --single --music --preview
node tests/browser.cjs --loading
```

catalog 测试会在临时目录中注册本文示例。加上 --browser 后还会打包并试听临时曲库，不修改项目的正式曲目。

注册时若失败，按报错的文件名及字段修复。bars 下标从 0 开始。旧曲库会保留到校验成功，看到旧内容时先检查注册命令的退出状态。浏览器测试使用本项目 Windows Chrome 环境，截图及默认主菜单试听保存在 spin。需要试听某章布阵曲时，用 `ChipMusic.render` 指定其 key。检查调试全曲播放、正式版解锁、暂停续播、循环衔接、封面、手机布局及加载页。离线合成测试能发现静音或异常振幅，音色和旋律仍需要实际试听。
