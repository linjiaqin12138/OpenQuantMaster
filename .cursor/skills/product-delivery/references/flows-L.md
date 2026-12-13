# L：完整澄清车道

适用于新产品/MVP、新能力、价值机制或产品级扩展点变化、主交互重做，或需分领域设计的大改动。无 GUI 也走完 A–H，但体验闸只用 ops/interaction。

gate 细则见 [`gates.md`](gates.md)，Grill 见 [`discovery.md`](discovery.md)，模板见 [`doc-model.md`](doc-model.md)，完整行为约束见 [`red-lines.md`](red-lines.md)。本文件拥有 L 的阶段与编排细则。

## 目录

- [阶段总览](#阶段总览)
- [编排细则](#编排细则)
- [A. Grill](#a-grill)
- [B. Scope](#b-scope)
- [C. Experience](#c-experience)
- [D. Contract](#d-contract)
- [E. Design](#e-design)
- [F. Implement](#f-implement)
- [G. Accept](#g-accept)
- [H. Freeze](#h-freeze)
- [完成标准](#完成标准)

## 阶段总览

| 阶段 | 主代理 | 默认派角色 | 停等确认 |
|---|---|---|---|
| A Grill | 提问、复述、记决策 | — | intent |
| B Scope | 写 product/brief，必要时写 architecture 意图 | [`pd-discover`](../roles/discover.md)（需翻库时） | 产品范围 |
| C Experience | 定操作清单与验收路径 | 有 GUI：[`pd-experience`](../roles/experience.md)；无 GUI：主代理写文字稿 | experience |
| D Contract | 先钉角色，对齐可感知契约 | [`pd-contract`](../roles/contract.md) | contract |
| E Design | 补决策、合并 design、消化核对 | [`pd-design`](../roles/design.md) | design |
| F Implement | 集成与歧义升级 | [`pd-implement`](../roles/implement.md)（大项目） | 已确认可写码 |
| G Accept | 审查 → 探路 → 请人拍板 | 先 [`pd-codereview`](../roles/codereview.md)，无阻塞再 [`pd-accept`](../roles/accept.md) | acceptance |
| H Freeze | 标 Frozen、提升图、CHANGELOG | 指挥者自己 | 人已说过 |

## 编排细则

主会话只保留决策、gate 状态、路径与下一问；子代理交短报告 + 路径，不交整页 HTML 或大 diff。

| 子流程 | L 默认 | 可主代理做的例外 |
|---|---|---|
| explore / 现状报告 | 派 `pd-discover` | 改动面一眼清晰，无需翻库 |
| 整页/多分支可点 Demo | 仅有 GUI 时派 `pd-experience` | 已有 Demo 的单按钮、文案或已确认分支小补丁 |
| 大流程图/状态图 | 有 GUI 派 experience，或派 `draw-diagram`；无 GUI 写 interaction | 改已有 Mermaid 两三行 |
| events/api/config 契约表 | 派 `pd-contract` | 改已有表一两行 |
| 分领域 `design-*` | 按需派 `pd-design`，禁止凑齐 | 用户确认只需一个极短领域且半页内 |
| design 定稿前核对 | 派 `pd-design` | 无例外 |
| 实现切片 | 大项目派 `pd-implement` | 单文件级补丁 |
| 写码后结构审查 | 派 `pd-codereview` | 本期无业务码；有阻塞须修后复审 |
| `pd-accept` | 无阻塞后派 `pd-accept` | 无界面时主代理跑脚本即可 |

`arena` / `interrogate` / `swarm` / `tdd` / `create-verification-skill` / `maintain-verification-skill` 只在用户本轮点名后由人启动，见 [`pstack-notes.md`](pstack-notes.md)。指挥者不代跑，也不读取整包上游原文。

## A. Grill

1. 读 `product/*`、`architecture/*`，已有答案不重问。
2. 按 discovery 一次一问，需要时给 2～3 个方案。
3. 结论写入 `design-decisions.md`；对人只发当前一条 A/B/C。
4. intent 明确通过后再进 B；请人读 brief 不算通过。

## B. Scope

1. 宏观变化时更新/创建 `product/VISION`、`MVP`、`CAPABILITIES`。
2. 模块清单变化时更新 `architecture/overview` 的意图描述。
3. 开 `changes/NNNN-slug/brief.md`，维护 gate 状态。
4. 需要代码现状时派 `pd-discover`，主代理读短报告。
5. 人确认范围后进 C，不请人审 brief。

## C. Experience

1. 先判本期是否改/新增可点 GUI；CLI、配置、Provider、纯 API、无新页面控件均为无 GUI。
2. 主代理写短 `ops-inventory.md`（阶段 × 动作 × 所见 × 系统反应）；无 GUI 写命令/配置步骤。
3. 写 `interaction.md`；价值路径仍糊可用人已指定的 `processize`。
4. **有 GUI**：整页新建或重做默认派 `pd-experience`。kickoff 给已确认约束、差异化句子、ops、输出路径与禁止事项；说明 Demo 可以丑、效果可模拟、演示控件单列，不交整页 HTML。
5. **无 GUI**：不派 HTML，不新建/重做 `prototypes/demo.html`；用 ops + interaction 说明怎么跑、看到什么、系统如何反应。
6. 已有 GUI Demo 的小补丁可由主代理做；牵动整页结构仍派。无 GUI 不顺手改旧 Demo。
7. Demo 只抽交互原则，不作视觉规格或成品控件清单；用差异化句子回检文案。
8. experience gate：有 GUI 给路径 + 怎么点，无 GUI 给操作/命令清单。低保真 Demo 默认不拍视频；成品级 HTML 动画例外见 gates。

## D. Contract

1. 先把谁改配置、谁执行对外/付费动作、GUI/Agent 做什么写入 `design-decisions.md`。
2. 有 Agent 先调查宿主实际能力；优先 one-shot 等待 + 标准输出，不可达用粘贴指令兜底，不预发明通道。
3. 从操作清单与交互原则反推契约，起草默认派 `pd-contract`；演示专用控件不进契约。
4. 草案放变更包 `contracts/`；配置/快照、全局/工程目录、参数档/单次覆盖分开。
5. contract 通过后进 E；写法见 doc-model 第 3 节。

## E. Design

1. 补全技术待决并更新 `design-decisions.md`。
2. 用户确认无遗留异议、同意拟派领域清单后，才按需派 `pd-design`；对外行为变化先改契约。
3. 主代理合并短 `design.md`，只含本期领域；能简单则简单，扩展点只写边界。
4. 定稿前必须派 `pd-design` 对照变更包、活文档与相关存量代码，只查：文档矛盾、可感知未决、写码歧义。
5. 核对报告可落 `plans/design-preflight.md`。主代理先修文档或一次一问补决策；阻塞未消化不得请用户开写。
6. 用户明确说「开始写码」后才进 F。

## F. Implement

确认可写码后派 `pd-implement`，其角色卡直接给 layered-codebase 路径。产品语义有歧义就停回 gate；实现不得把演示控件当产品控件。

实现发现对外契约或模块边界需变时先交回，由主代理同步现行契约 / architecture 并判断是否回闸。产品若承诺 Agent SKILL，按仓库约定落地权威路径与可选镜像。

## G. Accept

1. 派 `pd-codereview`，kickoff 给 product-delivery 根、layered-codebase 根和 diff 范围。有阻塞先派 `pd-implement` 修，再派 `pd-codereview` 复审；无业务码可跳过。
2. 无阻塞后派 `pd-accept`。优先已有 verify/control；否则有界面用 agent-browser，无界面交可复现脚本输出。付费边界按 gates 与 red-lines。
3. 核对演示控件未进产品；每条已回字母对应一行 `Dn=字母 仍成立，因为 <证据指针>`。
4. 主会话只把短证据交给人；证据不足不说「待验收」，人说「过」后才进 H。

## H. Freeze

触发只能是人明确说「过」。不过则按 red-lines 开会，不原样重试。

1. brief 状态 → Frozen，acceptance → 已通过。
2. 本包 CAP Next → Launch（若适用）；MVP 仍写该能力未实现则改掉。
3. 同步 `contracts/current`；长期模块图/时序提升到 `architecture/`。
4. 复核 product 宏观说明，更新 CHANGELOG。
5. 承诺 Agent SKILL 时核对权威路径；执行仓库 Approve 后收尾清单。
6. 对人只报 `pd-codereview` 无阻塞、证据指针、`brief Frozen，CAP-x Launch` 与改动的验收点。

## 完成标准

- A–E 拍板字母已回，核对报告已消化。
- 有业务码则 `pd-codereview` 无未消化阻塞；人已说「过」。
- 有界面有探路证据，无界面有脚本输出；无 GUI 未写 `demo.html`。
- 付费边界有 trace；真调用符合项目规则。
- 现行契约一致，长期图已入 architecture，product 宏观变化已更新。
- 变更包 Frozen、适用 CAP Launch、CHANGELOG 已写；承诺的 Agent SKILL 路径已落地。
- 人工纠正已升格为结构，不是「记住了」。
