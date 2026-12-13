# 对齐 gate 细则

gate 是硬停点；完整行为约束只由 [`red-lines.md`](red-lines.md) 拥有，本文件定义各闸的适用条件、产物和通过标准。

## 目录

- [确认用语](#确认用语)
- [1. intent gate](#1-intent-gate)
- [2. experience gate](#2-experience-gate)
- [3. contract gate](#3-contract-gate)
- [4. design gate（L）](#4-design-gate-l)
- [5. acceptance gate](#5-acceptance-gate)
- [gate 与档位](#gate-与档位)

## 确认用语

**算通过**：可以、按这个来、确认、同意、开始写码、无异议继续。  
**不算通过**：嗯、看看、差不多、先做着、随意、稍后看。

确认必须指向当前问题；拿不准只问「是否确认进入下一步：…？」。场景例见 [`gate-confirmations.md`](../examples/gate-confirmations.md)。

## 1. intent gate

| 项 | 内容 |
|---|---|
| 何时 | L 必过；M 用简短复述；S 请求已无歧义可跳过 |
| 产物 | 一句意图和相对旧品类的一句差异化心智；已拍板项写入决策清单 |
| 通过 | 用户明确认可当前这一句 |
| 未过 | 停在意图澄清，不扩写细稿或进入后续阶段 |

反例：把没反对当认可；一次抛十个问题；请人读 brief。

## 2. experience gate

| 项 | 内容 |
|---|---|
| 何时 | L 必过；M 仅当主路径人可感知操作变化 |
| 先判表面 | 本期是否改/新增可点 GUI；只动 CLI、配置、Provider、纯 API → 无 GUI |
| 必有产物 | `ops-inventory` + `interaction`（阶段 × 动作 × 所见 × 反应） |
| 有 GUI | 另加低保真可点 HTML Demo + README；只确认交互与文案心智 |
| 无 GUI | 只给操作/命令清单；不建 `demo.html` 或空 `prototypes/` |
| 通过 | 人看 Demo 路径或操作清单后明确说「过」，或指出要改的一步 |

Demo 可模拟效果；「仅演示」控件在 README 单列，不进入成品。方案与文案须用用户差异化句子回检。完整约束见 [`red-lines.md`](red-lines.md) 的体验产物节。

体验视频默认不要；仅当 GUI Demo 刻意对齐成品 UI、用 HTML 动画模拟交互时，直接出动画页视频，不派 agent-browser 点低保真网页。它与写码后的验收证据是两回事。

## 3. contract gate

| 项 | 内容 |
|---|---|
| 何时 | L 必过；M 动了协议/配置形状则过 |
| 前置 | 谁改配置、谁执行对外或付费动作、GUI/Agent 做什么已钉；宿主实际能力已调查 |
| 产物 | 外部可感知表：形状、错误码、HTTP/CLI/磁盘/WS/退出码；写法见 [`doc-model.md`](doc-model.md) 第 3 节 |
| 通过 | 核对角色无未决外部可感知矛盾；拍板点已一次一条回复字母 |
| 未过 | 停在契约对齐，不用实现替用户决定字段与行为 |

反例：`null` 占位、无用 API、运行快照进配置、为以后堆字段、与已确认动作对不上。

## 4. design gate（L）

| 项 | 内容 |
|---|---|
| 何时 | design.md 合并后、请用户定稿前 |
| 产物 | `pd-design` 的短报告：文档矛盾 / 可感知未决 / 写码歧义 |
| 对照 | 变更包 + product + architecture + 现行契约 + 相关存量代码 |
| 通过 | 报告已消化，字母已回，用户明确说「开始写码」 |
| 未过 | 停在设计核对；半页也不跳过 |

步骤见 [`flows-L.md`](flows-L.md) E。精简文档后靠这次核对抓外部可感知缺口，不靠把文档写长。

## 5. acceptance gate

| 项 | 内容 |
|---|---|
| 何时 | L/M 必过；S 以 diff/真机抽查 |
| 前置（有业务码） | [`pd-codereview`](../roles/codereview.md) 已审本期 diff；阻塞已修并复审，当前无阻塞 |
| 探路 | 无阻塞后派 [`pd-accept`](../roles/accept.md)；优先已有 verify/control，否则有界面用 agent-browser，无界面交可复现脚本输出 |
| 证据包 | 有界面的截图/settle/命令/generation 等短指针；无界面的命令与输出；付费边界另附 trace request body |
| 通过 | 人根据证据与/或真机点验明确说「过」；测试、审查、agent 探路均不能代替 |
| 通过后 | 指挥者冻结 brief、推进适用 CAP Next → Launch、更新 CHANGELOG |
| 未过 | 不 Frozen、不宣称完成、不说「待验收」 |

付费 API 默认 trace；真调用的条件、模型、档位与次数只看目标仓库 `docs/conventions/project-rules.md`，没有允许规则就不发。细则见 [`red-lines.md`](red-lines.md)。

## gate 与档位

```mermaid
flowchart LR
  S[S] --> S0[复述或跳过]
  S0 --> Code[确认后改码]
  Code --> Soft[结构自检/活文档]
  M[M] --> I[intent]
  I --> C{动协议?}
  C -->|是| K[contract]
  C -->|否| Code2[确认后改码]
  K --> Code2
  Code2 --> CR1[pd-codereview]
  CR1 --> V[acceptance]
  L[L] --> G1[intent]
  G1 --> Surf{有 GUI?}
  Surf -->|是| G2a[experience: Demo]
  Surf -->|否| G2b[experience: ops/interaction]
  G2a --> G3[contract]
  G2b --> G3
  G3 --> R[design 定稿前核对]
  R --> D[design]
  D --> Code3[编码]
  Code3 --> CR2[pd-codereview]
  CR2 --> G4[acceptance]
  G4 --> F[冻结]
```
