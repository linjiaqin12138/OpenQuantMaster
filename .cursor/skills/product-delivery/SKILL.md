---
name: product-delivery
description: >-
  Clarifies product intent, S/M/L sizing, confirmation gates, and living versus frozen docs.
  Use when defining an MVP or capability, opening a product change, making a scoped adjustment,
  organizing product/architecture/contract docs, aligning agent work to user intent, or maintaining
  CHANGELOG and current contracts. 中文触发：需求澄清、定产品/MVP、开新需求、小调整、维护现行契约、
  冻结变更包。Not for pure code-layer, module-implementation, or test-placement debates; use layered-codebase.
argument-hint: [目标：判档 | 新产品/MVP | 开变更 | 小调整 | 冻结/维护 | 定仓库文档结构]
---

# 产品交付（Product Delivery）

管「做什么、何时停、文档活/冷」；不管编码分层，也不替代目标仓库 `AGENTS.md`。激活后先执行下面的流程，**不预读全部 references、角色卡或上游方法论**。

## 接到任务时

1. **判档**：按语义影响 × 改动面确定 S/M/L；先查仓库估改动面，仍吃不准只问用户一句。
2. **按档加载**：只读对应的 `flows-S` / `flows-M` / `flows-L`，到下一阶段再补读该阶段文件。
3. **过闸再前进**：到 gate 就停，拿到有明确指向的用户确认才继续；可逆准备工作不拿来问人。
4. **确认后实现**：需要写码时派 `pd-implement`；产品语义仍有歧义就停回对应 gate。
5. **按档收尾**：本期写了业务码，先 `pd-codereview`，阻塞清完后 `pd-accept` 交证据；人说「过」才冻结。

## S / M / L 判档

语义影响看价值机制、产品级扩展点、核心业务语义与对外承诺；改动面同时计算代码、调用方、活文档与现行契约。

| 档 | 判定 | 唯一流程入口 |
|---|---|---|
| **S** | 语义基本不动、改动面小；有文档 diff 不等于升档 | [`flows-S.md`](references/flows-S.md) |
| **M** | 对外行为或协议局部变化，或改动面中等，仍是既有能力修补 | [`flows-M.md`](references/flows-M.md) |
| **L** | 新产品/MVP、新能力、价值机制/产品级扩展点/主交互变化，或需分领域设计 | [`flows-L.md`](references/flows-L.md) |

探索发现多调用点、多契约或主路径受影响就升档；实际只是小补丁加契约再生可降档。先停下改档，不沿用原流程硬做。正反例见 [`classify-SML.md`](examples/classify-SML.md)。

## 五条硬闸

1. **明确确认才过闸**：「嗯 / 看看 / 差不多 / 先做着」不算；Grill 一次一问，已确认、建议、待确认分开。
2. **现状与历史分开**：不回写 Frozen 正文；现行行为看代码、活文档与现行契约，对外契约变化同步 `contracts/current`。
3. **写码后按序收尾**：有业务码必须先 `pd-codereview`；有阻塞先修再复审，无阻塞再 `pd-accept`。角色与测试均不能宣布验收通过。
4. **体验与验收按表面举证**：无 GUI 禁止用 `demo.html` 充体验闸；有界面交探路证据，无界面交可复现脚本输出。最终过/不过只由人决定。
5. **付费边界默认 trace**：真调用只按目标仓库 `docs/conventions/project-rules.md`；没有允许规则就不为验收发付费请求。

完整且唯一的红线正文见 [`red-lines.md`](references/red-lines.md)。其余文件只写阶段条件、产物与完成标准，不另立一套红线。

## 五个 gate

| gate | 未通过时的停点 |
|---|---|
| **intent** | 不扩写产品细稿，不进入详设或写码 |
| **experience** | 不定稿契约，不进入业务实现 |
| **contract** | 不进入分领域详设，不用实现替用户决定字段与行为 |
| **design** | 不进入编码；定稿前核对未消化，不得请用户定稿 |
| **acceptance** | 不冻结、不宣称完成；证据不足不得说「待验收」 |

适用档位、产物、通过标准与确认反例见 [`gates.md`](references/gates.md) 和 [`gate-confirmations.md`](examples/gate-confirmations.md)。

## 文档真相分层

| 层 | 典型路径 | 何时改 |
|---|---|---|
| 产品宪法 | `docs/product/` | 定位、价值机制、能力分期、扩展点承诺变化 |
| 产品架构 | `docs/architecture/` | 模块边界或协作关系变化 |
| 现行契约 | `docs/contracts/current/` 或生成物 | 跟代码一起改 |
| 行为流水 | `CHANGELOG.md` | 用户可见行为或对外契约变化 |
| 历史变更包 | `docs/changes/NNNN-slug/` | 落地后冻结，只读 |
| 实现细节 | 代码 / shared schema | 控件与字段细节的最终真相 |

产品现状不从历史包拼接；代码与活文档冲突时改活文档。模板、图归属与发现规则见 [`doc-model.md`](references/doc-model.md)。

## 角色派发

主会话是指挥者，只留决策、gate 状态与产物指针。kickoff 第一行写 `Read <product-delivery 根绝对路径>/roles/<role>.md`，并带目标、输入路径、约束、已确认结论、输出路径和交回格式；不让子代理继续嵌套派发。

| 角色 | 何时派 | 角色卡 |
|---|---|---|
| `pd-discover` | 需翻库估改动面或续作对齐 | [`discover.md`](roles/discover.md) |
| `pd-experience` | 体验闸前；有 GUI 做 Demo，无 GUI 只做文字稿 | [`experience.md`](roles/experience.md) |
| `pd-contract` | 角色边界已钉，要起草外部可感知契约 | [`contract.md`](roles/contract.md) |
| `pd-design` | 分领域设计，或 design 定稿前核对 | [`design.md`](roles/design.md) |
| `pd-implement` | 用户明确确认可写码之后 | [`implement.md`](roles/implement.md) |
| `pd-codereview` | 写码后、请人 Approve 前 | [`codereview.md`](roles/codereview.md) |
| `pd-accept` | `pd-codereview` 无阻塞后、请人拍板前 | [`accept.md`](roles/accept.md) |

S 由指挥者独扛，必要时派 `pd-discover`；写码后按 layered-codebase checklist 自检，吃不准或跨层再派 `pd-codereview`。M/L 的默认分工由各自 flow 拥有。人启动的上游工具见 [`pstack-notes.md`](references/pstack-notes.md)，指挥者不得代跑。

## 按任务条件加载

| 当前任务 | 只读这些 |
|---|---|
| 执行某档流程或查 DoD | 对应 `references/flows-{S,M,L}.md` |
| Grill、方案对比、差异化回检 | [`discovery.md`](references/discovery.md)；需要话术再看 [`human-facing-replies.md`](examples/human-facing-replies.md) |
| 到某个 gate | [`gates.md`](references/gates.md) 对应节；确认话术看 [`gate-confirmations.md`](examples/gate-confirmations.md) |
| 查完整行为约束或交付回复 | [`red-lines.md`](references/red-lines.md) |
| 写文档、冻结或查图归属 | [`doc-model.md`](references/doc-model.md)；冻结前再看 [`review-checklist.md`](references/review-checklist.md) |
| 写码或审查代码 | 对应角色卡直接给出的 layered-codebase 路径，不经 pstack |
| 接入目录或 AGENTS.md | [`docs-layout.md`](templates/docs-layout.md) / [`AGENTS-snippet.md`](templates/AGENTS-snippet.md) |
| 检查目录骨架或冻包条件 | 运行 `scripts/check-docs-layout.mjs` / `scripts/check-change-ready.mjs`，无需读脚本正文 |
| 查规范出处 | [`sources.md`](references/sources.md)（仅维护时） |
