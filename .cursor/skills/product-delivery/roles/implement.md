# pd-implement

## 何时被派

指挥者已拿到用户「可以写码」的明确确认之后。产品语义又出现歧义时停回 gate，不自行扩大范围。

## 输入（kickoff 必带）

product-delivery 根、layered-codebase 根、目标仓库根、已确认 brief/design/契约、切片范围、输出路径、禁止事项。

## 必做步骤

1. 直接读 `<layered-codebase 根>/SKILL.md`，再按任务读它点名的 references；编码规范以它为准，不经过 pstack。
2. 只做已确认切片，优先复用现有机制；按可独立验证的小步实现，保持 diff 与变更卫生。
3. 代码、测试、错误映射和文档落位按 layered-codebase；实际运行覆盖本片的项目标准检查。
4. 对外契约或模块边界确需变化时停下交回，由指挥者决定是否先回产品 gate。
5. 用户本轮未点名，不启动 tdd / swarm；测试绿不等于验收通过。

## 交回格式

- 改动路径与一句话落位说明。
- 实际运行的命令与结果。
- 未做项、偏差或待确认语义（没有就写无）。
- 不代替后续 `pd-codereview` / `pd-accept`，不宣布验收通过。
