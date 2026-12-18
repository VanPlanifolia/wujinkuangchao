# 关卡尝试记录

`attempts/engine.js` 按关卡保存三项目标。每局非演示战斗按下「开始战斗」时立即增加一次总尝试并保存，手动停止和失败都计入。玩家实际通关时写首次通关序号，结算达到三星时写首次三星序号。重复通关只增加总尝试，不改已经达成的序号。

## 数据结构

`p.stageAttempts` 以关卡内部编号 `0` 到 `49` 为键：

```json
{
  "0": {"total": 4, "clear": 3, "threeStar": 4, "legacy": false}
}
```

- `total`：累计开始的非演示战斗次数。
- `clear`：第一次非手动胜利发生在第几次尝试，尚未达成为 `null`。
- `threeStar`：第一次结算三星发生在第几次尝试，尚未达成为 `null`。
- `legacy`：旧档升级时已经通关或已有星级的关卡，历史尝试无法还原。此类条目显示「旧档未记录」，之后继续游玩只累加 `total`，不会伪造首次通关或三星序号。

新档初始 `stageAttempts` 为 `null`，加载迁移后变成 `{}`。旧存档没有该字段时，迁移会检查已有 `wins` 和星级，为已有进度的关卡建立 `legacy:true` 条目。手动存档点包含这些记录，读档、回档和换槽均独立生效。

## API

|方法|作用|
|---|---|
|`attemptBook.normalize(player)`|清理非法值、越界序号，并从旧档进度建立 legacy 条目|
|`attemptBook.begin(player, n)`|总尝试 +1，返回本次尝试序号，由 `start()` 调用|
|`attemptBook.finish(player, n, result)`|记录首次通关与首次三星，由 `finish()` 调用|
|`attemptBook.get(player, n)`|返回某关记录，未记录则返回 `null`|

`finish()` 在没有 `b.attempt` 时会补调用一次 `begin`，兼容直接构造战斗的测试与脚本。实际游戏在 `start()` 就写入尝试序号，因此中途关闭页面也能保留已开始的尝试。

## 成就联动

结算完成并写入尝试记录后，界面会异步调用一次 `reconcileAchievements()`。后续可以新增 `progress` 成就读取 `attemptBook.get(p, n)`，例如：

```js
{
  id: 'first-chapter-first-try',
  event: 'stage.attemptRecorded',
  progress: {
    order: 20,
    when: player => {
      const record = attemptBook.get(player, 9)
      return record?.clear != null && record.clear <= 1
    }
  }
}
```

`legacy:true` 的关卡不会满足 `clear`/`threeStar` 条件，避免旧版未记录数据误领挑战成就。不要把它用于累计击杀或全局尝试总数，它就是关卡维度的历史记录模块。

## 验证

运行 `node tests/attempts.cjs` 验证开始、失败、手动停止、首次通关、首次三星、重复尝试、旧档迁移、非法数据清理与越界保护。浏览器测试验证开始即保存、结算弹窗展示、关卡选择页展示和存档持久化。
