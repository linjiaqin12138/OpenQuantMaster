---
name: layered-codebase
description: 用一套语言无关的分层架构（Protocol → Service → UseCase → Provider/Repository）约束代码组织、模块所有权、错误模型、测试归属和 agent 写码边界，让代码结构一致、易 review、可增量演进。当用户要新建项目/新模块、给项目定架构规范、写新功能、review 代码、判断模块边界，或抱怨 agent 写码太自由/过度拆分/脚本太散/扩展困难时使用。
argument-hint: [目标：新建项目 | 接入分层 | 写功能 | review 代码 | 审查架构违规]
---

# 分层代码库（Layered Codebase）

一套**语言无关**的工程约束。核心目标：

1. 打开仓库，能判断这段代码保护什么概念、由谁拥有、该由谁测。
2. Review 看结构契约与真实坏味道，不靠个人审美逐行挑错。
3. 架构复杂度按需增长，允许升级，也允许合并与降级。

## 核心信条

1. **所有权优先于落点**：先问概念归谁、谁有权改，再问放哪个目录；禁止用 `common` 代替所有权。
2. **依赖只向内**：Protocol 只调 Service；Service / UseCase 可依赖 Domain；UseCase 依赖 Provider / Repository / Gateway / Port。不得反向取上层内脏。
3. **Service 分编排与能力**：能力门面只挂外部能力；编排门面可直接协调 UseCase / Domain，禁止经兄弟 Service 空转发。
4. **UseCase 是完整应用动作**：一个动作一个；纯规则校验归 Domain，进程配置读取归 Gateway，不为凑层包装。
5. **稳定依赖创建时注入**：每次执行只传动作 input 与请求上下文；禁止全局 db / 可变配置 / Service Locator 隐藏依赖。
6. **配置集中读取、窄口下发**：全量 source 只进组合根，消费者只拿自己的配置。
7. **错误码是契约**：码分属各层并显式映射；`unknown` 只兜底，可重试性由 code 推导。throw / Result 看现场是否要分支。
8. **每个行为只有一个主要测试归属**：Provider 证传输，Service 证应用动作，Protocol 证协议映射，不为每层复制平行套件。
9. **复杂度按需引入**：Domain / Gateway 按组件职责出现；UseCase / Port / UoW 等看触发条件。新抽象必须说清隐藏了什么决策。
10. **能工具化就不靠散文**：能进 linter / type checker / test / CI 的规则做成确定性检查；只有需要判断力的才留给 review。

## 三种使用方式

### A. 新项目 / 新模块：先定边界，再写代码

1. 读 `references/complexity-ladder.md`，判断当前该停在哪一级；默认从少开始。
2. 读 `references/design-boundaries.md` 定概念所有权、门面类型和必要组件。
3. 按 `templates/repo-layout.md` 只建当前需要的目录；可选目录不预建。
4. 把 `templates/AGENTS.md` 复制到仓库根并按实际命令改写。
5. 按 `templates/tooling.md` 接上确定性检查，并把命令写进 AGENTS.md。

### B. 写功能：先判动作与规则，再落层

1. 判断完整应用动作、内部步骤、领域规则与外部 I/O，分别归 UseCase、所属模块、Domain、Provider / Gateway / Repository。
2. 查 `references/architecture.md` 对应层职责；跨簇协作按 `design-boundaries.md`，禁止为合规制造回调或复制。
3. 按 `references/testing.md` 确定唯一主要测试归属。
4. 提交前先用 `references/smells.md` 查阻塞项，再过 `references/review-checklist.md` 与 `references/agent-rules.md`。

### C. Review：先坏味道，再清单

先审 `smells.md` 的 S1–S11，再按 `review-checklist.md` 检查错误、测试与变更卫生。每条阻塞项给代码证据和规则出处；不做无关重写。规范未覆盖时标待确认，不能把个人偏好当 blocker。

## 分层速查

| 组件 | 一句话 |
|---|---|
| Protocol | 协议解析、调用 Service、响应与错误映射；不写业务规则 |
| Service | 对外能力门面或流程编排门面；持有装配与正式生命周期 |
| UseCase | 一个完整应用动作；协调应用依赖、事务、重试与错误映射 |
| Domain | 有领域行为的值对象与策略，保护概念不变式；不做 I/O |
| Provider | 无状态第三方单次传输，藏 SDK 细节 |
| Gateway | 进程级配置/密钥/文件等资源入口，由组合根管理寿命 |
| Repository | 表/行持久化；接收 session，不 commit |
| utils | `pure/`（lodash，无本地 IO）+ `io/`（本地机制效应）；按能力可发现；`pure` 不得依赖 `io` |
| Engine | 无领域知识、可独立发布的自洽子系统 |
| models | 跨层稳定结构与通用 Result/Error，不收各领域行为 |

层职责与错误模型见 `references/architecture.md`；所有权、门面二分、跨簇与依赖注入见 `references/design-boundaries.md`。

## 复杂度按需增长

**不要一上来搭完整分层，也不要把分层当单向棘轮。** 升级前必须能回答：触发条件是什么、不升的具体痛点是什么、升级后如何证明有效。空转发、无第二实现的 Port、只包一行的 UseCase 都应考虑降级。

Domain、Gateway、Engine 是**组件归属**，不是必须依次经过的数字层。完整升级/降级条件与组件归属表只在 `references/complexity-ladder.md`。

## 测试速查

```text
用组合根构建真实 Service
  → 调用它的语义化方法
  → 跑真实 UseCase / Domain
  → 只 patch 具体 Provider 等外部边界
  → 断言公开 ServiceResult
```

Repository 用真库；Protocol 只测协议映射。不要为例行 UseCase、Domain、models 或 composition 建平行测试；独立且无法经公开面清晰表达的组件才单独测。细则见 `references/testing.md`。

## Agent 红线摘要

- 新增顶层目录、引入新依赖、改变公开接口、动 AGENTS.md 命令：先问。
- 一次改动只做一件事；不顺手重构、格式化或升级依赖。
- Protocol 不写业务；Provider 不读配置、不做长轮询；Repository 不 commit。
- 禁旁路门面、内部专用空转发、无主规则进 common、非应用动作抬成 UseCase。
- Domain 不依赖应用门面；消费者不拿全量 ConfigGateway；不用模块级可变全局隐藏依赖。
- 改完必须提供实际运行的验证命令与结果；人工纠正按 `architecture.md` §12 升格，禁止只写「记住了」。

完整红线见 `references/agent-rules.md`。

## Definition of Done

- [ ] 概念有主人，门面类型清楚；无旁路、空壳层与假合规跨簇
- [ ] 分层落位正确，Domain / 配置 / 稳定依赖边界符合 rules
- [ ] `smells.md` 无未消化阻塞项
- [ ] 错误码归属明确并逐层映射
- [ ] 新行为有测试且归属不重复
- [ ] lint / type check / test 已实际运行并通过
- [ ] 新依赖、顶层目录、公开接口已获批准；触发条件的 ADR 已写
- [ ] 文档与代码一致；最终回复列出真实验证结果
- [ ] 有人工纠正则已升格并清掉坏样例；没有则注明「本次无纠正」

## 参考文件

| 文件 | 何时读 |
|---|---|
| `references/design-boundaries.md` | 定所有权、门面类型、Domain/Gateway、跨簇、依赖注入 |
| `references/smells.md` | Review 主入口：S 阻塞项与 A 建议项 |
| `references/architecture.md` | 查各层职责、模型/配置、错误、事务、Port 与生命周期 |
| `references/complexity-ladder.md` | 查唯一完整升级/降级与组件归属表 |
| `references/testing.md` | 查测试归属与 patch 策略 |
| `references/agent-rules.md` | 查 agent 行为红线、变更规模与 DoD |
| `references/review-checklist.md` | 坏味道之后检查错误、测试、副作用与变更卫生 |
| `references/sources.md` | 查规范出处 |
| `templates/repo-layout.md` | 查可选目录与窄配置装配示例 |
| `templates/AGENTS.md` / `templates/tooling.md` | 接入目标仓与工具链 |
| `scripts/init_scaffold.py` | 生成当前等级所需骨架，不生成可选 Domain/Gateway 空目录 |
