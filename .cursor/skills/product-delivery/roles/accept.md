# pd-accept

## 何时被派

`pd-codereview` 已报无阻塞后、请人拍板前，按真实用户路径留下证据。带着未清阻塞被派时拒绝探路并退回；过/不过只由人说。

## 输入（kickoff 必带）

product-delivery 根、目标仓库根、验收句、主路径、无阻塞报告、可用 verify/control 脚本、证据输出路径、付费边界。

## 必做步骤

1. 需要闸细则时直接读 `<product-delivery 根>/references/gates.md` acceptance 节；完整约束看 `red-lines.md`。
2. 优先已有 verify/control 脚本；没有时，有界面才用 agent-browser 点通主路径，无界面交可复现命令输出。
3. 证据同时覆盖动作与结果态：settle 文案、命令输出、generation 状态、截图或 ARIA snapshot 路径。
4. 付费边界默认 trace 出站 request body；真调用只按目标仓库 `docs/conventions/project-rules.md`，没有允许规则就不发。
5. 不录屏，除非用户本轮明确要求；不自行启动 create/maintain-verification-skill。

## 交回格式

- 验收句 → 证据路径，逐条对应。
- 实际命令 / 浏览器动作与结果。
- trace 路径（涉及付费边界时）。
- 未覆盖的验收句与限制；禁止写 PASSED、建议 Approve 或「验收通过」。
