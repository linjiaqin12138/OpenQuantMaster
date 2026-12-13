# 模块边界与所有权

分层回答「代码如何向内依赖」；本文回答更靠前的两个问题：**这个概念归谁，以及这次协作需要对方的完整能力还是内部规则。**

## 1. 先定所有权，再选落点

写码与 review 先问：

1. 这条规则或类型保护的是哪个概念？
2. 谁有权修改它？是否只有一个变更理由？
3. 调用方是消费者，还是被误当成了主人？
4. 调用方需要完整应用动作，还是只想借一条规则？

禁止用「多个地方要用，所以建 `common`」回答。复用次数不是所有权。

例：`WorkspaceMediaPath` 的路径不变式既不属于 Inventory，也不属于 Run。若两者都消费它，正确方向是：

```text
Inventory ─┐
           ├─→ domain/WorkspaceMediaPath
Run ───────┘
```

不是 `Run ↔ Inventory`，也不是 `utils/common`。

## 2. Domain：领域策略与值对象行为

放：

- 有领域词的不变式、解析与校验；
- 值对象行为和领域策略；
- 可被多个应用动作共享、但不拥有应用流程的规则。

不放：

- 无领域词、无本地 IO → `utils/pure/<capability>`；无领域词本地 IO → `utils/io/<capability>`；
- 外部传输、文件与配置 I/O → Provider / Gateway / Repository；
- 请求格式校验 → Protocol；
- 完整应用动作 → UseCase。

约束：

- 路径按 `domain/<concept>/` 命名，不按 `domain/common/` 或技术类型分组。
- Domain 不得 import `services/`、`protocols/` 或其他应用门面。
- 同一不变式出现第二个调用方，或需要从错误主人迁出时，建立 `domain/<concept>/`。
- 单调用方且概念清晰时，可暂放在拥有该概念的名词簇旁的非 UseCase 模块；第二调用方出现时再提升。禁止复制到消费者私有实现。
- `models/` 继续放跨层稳定结构；带解析、校验或不变式行为的值对象优先进 Domain。
- Domain 可以复杂。复杂度不改变规则的所有权。

校验判据：必填、类型、请求信封属于 Protocol；路径形状、状态迁移等领域约束属于 Domain；只有「发布前检查 / 导入预检」这类可独立发起、协调依赖并返回完整报告的校验才是 UseCase。

## 3. Gateway：外部资源与进程级配置入口

放：

- 进程级配置、密钥与共享 client factory；
- 不属于表/行持久化的文件或外部资源网关；
- 生命周期由组合根拥有的 I/O 入口。

不要抬成查询型 UseCase，也不要塞进 Repository（除非确实是表/行持久化）。逻辑 UseCase 默认可由 Service 组装；Gateway 与共享 client factory 默认由组合根注入。

### 配置使用权

**集中读取不等于全量下发。** 一个底层 source 可以统一读环境变量或配置文件，但完整 source 只进入组合根。消费者只接收自己的窄配置：

```text
EnvConfigSource
      ↓
Composition Root
      ├─→ RunConfig ─────────→ RunService
      └─→ MediaStorageConfig → MediaStore
```

- 配置类型按拥有它的概念划分，例如 `RunConfig` / `MediaStorageConfig`。
- 禁止消费者依赖可任意 `get(key)` 的全量 ConfigGateway，读取无关模块配置或密钥。
- 先拆使用边界，不按每个字段建 Gateway。无关变更频繁相撞、读取机制混杂或生命周期分化后，再拆实现。
- 窄接口是依赖边界，不代替密钥的实际访问控制。

## 4. Service：编排门面与能力门面

Service 仍是 Protocol 的入口，但内部职责分两类：

| 类型 | 职责 | 禁止 |
|---|---|---|
| 能力 Service | 只暴露有外部调用方的独立能力；转发对应 UseCase | 为编排方挂内部专用、只空转发的方法 |
| 编排 Service | 协调多个 UseCase / Domain，拥有完整流程的顺序、生命周期与取消语义 | 经兄弟能力 Service 空转发；绕过正式门面直取内部实现 |

```text
Protocol ─→ OrchestratorService ─→ UseCase A
                    ├───────────→ UseCase B
                    └───────────→ Domain
Protocol ─→ CapabilityService ───→ UseCase C
```

编排 Service 可以决定动作顺序与流程衔接，但不亲自实现 Domain 规则、Provider 传输或 Repository 读写。UseCase 已拥有的应用事务、重试策略仍归 UseCase。

「一切协作必须 Service → Service → UseCase」废止。Protocol 仍只调 Service，不直调 UseCase。一个简单动作由能力 Service 转发即可，不额外制造编排层。

## 5. UseCase 之间：完整动作、规则与编排

| 情况 | 做法 |
|---|---|
| A 需要 B 的完整应用动作，且 A 语义天然包含 B，例如 generate 包含 persist | 允许 `A → B`；目标仓依赖检查按具体一对白名单放行 |
| A 只需要 B 的不变式 | 提取 Domain，A/B 共同依赖 Domain |
| 只是把多个动作串成产品流程 | 放编排 Service |
| 说不清 | 先定所有权，不用回调、复制逻辑或平行 Port 绕过规则 |

白名单不是任意跨簇许可证。不得形成循环依赖；出现 `A → B → A` 时重新划分所有权或编排位置。

## 6. UseCase 的依赖寿命

显式依赖不等于每次执行都传 deps。按寿命分开：

| 参数 | 提供时机 | 例子 |
|---|---|---|
| 稳定依赖 | 创建 UseCase 时 | Repository、Gateway、Clock |
| 动作输入 | 每次执行 | `runId`、生成参数 |
| 请求上下文 | 每次执行或请求作用域 | actor、transaction、trace context |

优先单动作函数或工厂：

```ts
const cancelRun = makeCancelRun({ runs, jobs })
await cancelRun({ runId })
```

稳定依赖由工厂捕获；每次调用只传 input 与真正变化的请求上下文。请求级事务不得捕获进长期存活的闭包。禁止为减少参数使用模块级全局 db、可变全局配置或万能 Service Locator。

## 7. 深模块与按需演进

新层、新文件或新抽象之前问：**它隐藏了什么决策？** 答不出来就是浅模块，优先合并。

- 稳定策略有多个调用方且能明显简化它们时，允许下沉 Domain，形成深边界。
- 不为「Provider 必须薄」把无关领域规则堆进巨型 UseCase。
- 优先设计掉异常路径，再扩错误码表。
- Port、UoW、Strategy 等在坏味道出现后引入；降级与删除同样允许。
- 基本依赖方向预先确定，复杂抽象由真实坏味道触发；不预先堆满分层图。

各类症状与 review 级别统一见 [`smells.md`](smells.md)，本文不另维护坏味道清单。
