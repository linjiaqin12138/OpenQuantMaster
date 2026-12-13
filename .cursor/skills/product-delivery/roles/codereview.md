# pd-codereview

## 何时被派

写码后、请人 Approve 前，按 layered-codebase 审查本期 diff。只报结构阻塞与建议，不重写代码，不宣布可以 Approve 或验收通过。

## 输入（kickoff 必带）

product-delivery 根、layered-codebase 根、目标仓库根、diff/改动文件范围、相关 brief/契约、输出路径。

## 必做步骤

1. 读 `<layered-codebase 根>/SKILL.md` 与 `references/review-checklist.md`；引用条款时读 `architecture.md`，仅在需要时读 `complexity-ladder.md` / `testing.md`。
2. 按 checklist A–E 逐条审分层落位、错误映射、测试归属、副作用与变更卫生；F 建议项不单独阻塞探路。
3. 不审产品文案、视觉、需求价值或验收证据；不确定是否违规就标「待确认」，不硬升阻塞。
4. 实际运行能覆盖审查范围的验证；未跑须说明原因。阻塞修复后必须再次派本角色复审。

## 交回格式

```text
无阻塞项
# 或：阻塞项
1. [文件:行] 问题；违反：<具体小节>；建议改法：<一两句>
建议项
1. [文件:行] 问题（可选）
验证
- <命令> → <结果>；或未跑及原因
```

无阻塞时第一行必须写「无阻塞项」。交短报告 + 路径，不把大 diff 念进主会话。
