# M：薄变更

适用于对外行为或协议局部变化，或改动面中等，仍是既有能力修补。典型请求：API 字段改名、新增多个可选字段并展示、把单步「自动跳过」改为「必须确认」。牵动主路径或多份契约则升 L。

## 步骤

1. **判档确认**：复述语义影响与改动面，拿到明确确认。
2. **写 `brief.md`**（半页内）：目标、In/Out、验收句、关联契约/模块与 gate 状态，放入 `changes/NNNN-slug/`（或仓库约定根）。
3. **可选交互补丁**：仅当主路径人可感知操作变化。有 GUI 派 [`pd-experience`](../roles/experience.md) 改一处 Demo 或补 interaction；无 GUI 只补文字 ops/interaction，不写 HTML。
4. **现行契约/架构补丁**：改到的事件、API、配置写入 `contracts/current`；模块关系变化才改 architecture。
5. **contract gate**（动协议时）：有未决拍板点才问一个字母，不请人读表。
6. **确认可写码**：派 [`pd-implement`](../roles/implement.md)。
7. **`pd-codereview`（写了业务码则必做）**：派 [`pd-codereview`](../roles/codereview.md) 审本期 diff；有阻塞先修再复审。
8. **`pd-accept`**：无阻塞后派 [`pd-accept`](../roles/accept.md)。有界面交探路证据，无界面交脚本输出；付费边界按 [`red-lines.md`](red-lines.md)。人说「过」才进下一步。
9. **冻结**：更新 CHANGELOG；brief 状态 → Frozen、acceptance → 已通过；本包 CAP Next → Launch（若适用）；修正 MVP 已实现的说明；执行仓库 Approve 后收尾清单。

其他 Frozen 包与产品宪法的边界见 [`red-lines.md`](red-lines.md)。brief 模板见 [`doc-model.md`](doc-model.md) 第 5 节。

## 何时升 L

- 需要完整有 GUI 交互 Demo 对齐主路径。
- 要多轮 Grill 才能定价值机制或扩展点。
- 要分多领域 design 才能安全开写。

升档后改走 [`flows-L.md`](flows-L.md)。

## 完成标准

- brief 已写给实现 agent，实现未超 In/Out；拍板字母均有明确回复。
- 现行契约及必要 architecture 已更新。
- 有业务码则 `pd-codereview` 无未消化阻塞。
- 有界面则证据已交，无界面则脚本输出已交，且人说「过」；付费边界符合项目规则。
- CHANGELOG 已写；变更包 Frozen，关联 CAP Launch（若适用）。
