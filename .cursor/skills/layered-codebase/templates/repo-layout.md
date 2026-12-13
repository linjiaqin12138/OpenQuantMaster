# 目录布局模板

**只建当前需要的目录。** 空目录不建；Domain、Gateway、Port 等可选组件不是满级标志。

## 全量参照（不要照单全建）

```text
project_root/
├── src/
│   ├── protocols/
│   ├── services/           # 能力门面 / 编排门面
│   ├── use_cases/          # 一个完整应用动作一个模块
│   ├── domain/             # 可选：domain/<concept>/ 领域策略与值对象行为
│   ├── gateways/           # 可选：进程级配置/文件资源入口；也可按仓库习惯用 config.ts
│   ├── providers/
│   ├── repositories/
│   ├── engines/            # 可选：可独立发布的无领域子系统
│   ├── ports/              # 可选：有替换触发条件才建
│   ├── adapters/           # 可选
│   ├── models/             # 跨层稳定结构 + Result/Error
│   ├── utils/
│   │   ├── pure/           # lodash 档：无本地 IO（如 retry/、text/）
│   │   └── io/             # 本地机制效应（如 fs/）；仍无领域词
│   └── config.(ext)        # 外部配置形状与加载；只由组合根取全量
├── tests/
│   ├── services/
│   ├── providers/
│   ├── protocols/
│   ├── utils/              # 镜像 pure/ 与 io/
│   └── repositories/
├── docs/
├── scripts/
└── AGENTS.md
```

`domain/` 与 `gateways/` 不随数字等级自动创建，也不进入脚手架默认目录。出现 `design-boundaries.md` 规定的触发条件后再建。

## 按等级裁剪

| 级别 | 实际建什么 |
|---|---|
| 0 | `scripts/` 或一个明确命名的脚本；值得测时加 `tests/` |
| 1 | `src/services/`、`src/protocols/`、`tests/services/` |
| 2 | 加 `src/use_cases/`；测试仍归 Service，不建例行 `tests/use_cases/` |
| 3 | 加 `src/providers/`、`tests/providers/` |
| 4 | 加 `src/repositories/`、Repository 集成测试 |
| 5 | 加 `src/ports/`、`src/adapters/` |
| 6 | 不新建目录；UoW 放 Repository 或 UseCase 所属模块 |
| 7 | 加 `src/composition.(ext)` 或 `src/bootstrap.(ext)` |
| 8 | 不新建目录；请求上下文放各层旁边或稳定共享结构 |

## 每个目录放什么 / 不放什么

| 目录 | 放 | 不放 |
|---|---|---|
| `protocols/` | 入参解析、协议校验、调用 Service、渲染、错误映射 | 业务逻辑、直调 UseCase/Provider/Repository |
| `services/` | 能力门面；编排门面；UseCase 组装；窄 Config | 内部专用空转发、旁路、通用 run、Provider 细节 |
| `use_cases/` | 单动作函数/工厂、Input/Output、窄配置、应用协调、事务 | 多动作分派、纯规则包装、全量配置、全局 db |
| `domain/` | 按概念组织的不变式、解析、校验、值对象行为 | I/O、应用门面依赖、common、完整应用流程 |
| `gateways/` | 配置/密钥/文件资源入口、共享 client factory | 查询 UseCase 改名壳、表行 Repository、业务规则 |
| `providers/` | 无状态第三方传输函数 | 配置读取、账号选择、长轮询、全局 client |
| `repositories/` | 表/行读写，接收 session | commit、Result、非表行资源 |
| `engines/` | 自洽子系统公开门面与内部策略 | 领域知识、上层依赖、暴露内部模块 |
| `ports/` / `adapters/` | 调用方需要的能力与具体实现 | SDK 镜像、多后端选择、无关业务 |
| `models/` | 跨层稳定结构、Result/Error | UseCase 私有形状、所有数据类、协议序列化 |
| `utils/pure/` | 无本地 IO 的通用工具（可包装调用方传入的 effect） | 本地 IO、import `utils/io`、应用层、领域规则、common |
| `utils/io/` | 本地机制效应（无领域词、显式参数、机制码 Result）；可依赖 `pure` | import 应用层、读全局配置、领域规则、common、塞进 `pure` |
| `scripts/` | 一次性迁移与运维 | 被应用 import 的长期业务逻辑 |
| `tests/` | 按主要行为归属组织 | 为每层复制平行套件 |

## UseCase 与配置装配形状

稳定依赖创建时注入，执行只传 input 和请求上下文：

```ts
export function makeCancelRun(deps: CancelRunDeps) {
  return (input: CancelRunInput) => {
    // 使用 deps.runs / deps.jobs 完成 cancelRun
  }
}

const cancelRun = makeCancelRun({ runs, jobs })
await cancelRun({ runId })
```

集中读取配置，但由组合根窄化后注入：

```text
EnvConfigSource
      ↓
Composition Root
      ├─→ RunConfig ─────────→ RunService
      └─→ MediaStorageConfig → MediaStore
```

不要把全量 `ConfigGateway` 发给消费者，也不要为每个字段建 Gateway。请求事务不得捕获进长期 UseCase 闭包。

## 文件命名

- 按能力或概念命名：`services/order`、`domain/workspace_media_path`、`utils/pure/retry`、`utils/io/fs`；不要 `*_service`、`common`；`utils/` 根下不直接放能力模块。
- Service 名偏名词，UseCase 名偏动词；编排与能力都是 Service，不靠增加 `*_service` 后缀区分。
- Provider 一次函数一次传输边界；Repository 按领域能力命名。
- 跨模块协议字面量有唯一来源；文件命名风格全仓一致。

## 组合根

- `src/composition.(ext)` 或 `src/bootstrap.(ext)`，全仓统一。
- 只做：加载外部配置 → 构造窄 Config 与 Gateway → 构造 Service / UseCase 工厂 → 注册关闭。
- 不含业务判断。一次性 CLI 可直接构造 Service，不设组合根。

## 一次性脚本与半途迁移

长期能力进入正式层，一次性运维进 `scripts/`，临时验证不提交。

迁移被打断时，不只用 TODO 留现场：在目标仓现有 active brief 或 `docs/issues/` 写当前真相、已完成、剩余和下一步；Frozen 文档不回写。没有既有备忘机制时先问用户，不自创顶层目录。
