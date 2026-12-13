# 单点校准示例

例子用于校准判断力，不新增分层规则。实际判断仍以目标仓现行 layered-codebase 为准。

## 1. 简单需求被拆成一对空壳

症状：

```text
Protocol → AService → BService → UseCase
```

`BService` 没有 Protocol 调用方，不隐藏生命周期、装配或能力边界，只把 A 的调用原样转给 UseCase。

校准卡：

```text
Point：移除 A→B 之间的空转发，让真实编排方直调该应用动作
Type：over-split
Evidence：B 的全部方法只转发；无外部调用方；无独立错误/生命周期策略
In：A、B、被调动作、相关 import 与测试
Out：不重组同一目录的其他 Service
Verify：真实 Protocol 路径与相关测试仍通过
```

不要把「减少文件」当证据。如果 B 实际拥有取消语义、共享 client 或对外能力面，就不能合并。若目标仓现行规则仍强制所有协作经过 Service，这是规则冲突，应先按 `rule-gap` 处理，不做静默例外。

## 2. 多个模块借一条规则，规范没有 Domain 落点

症状：Inventory 与 Run 都解析 WorkspaceMediaPath；Run 为复用函数依赖 Inventory，但现行规范只有 UseCase、Service、utils 等桶。

这不是简单的「同层横禁」问题。真正的点是路径不变式没有主人。

```text
Point：给 WorkspaceMediaPath 建立唯一 Domain 所有者
Type：rule-gap
Current → Target：Inventory/Run 横向借用 → 二者共同依赖 domain/WorkspaceMediaPath
In：该规则、两个消费者、对应测试
Out：不顺手建立完整 DDD 目录，不迁移其他解析函数
```

如果这是首次出现且目标仓不允许立即改规范，可以先交建议校准卡。若同类人工判断反复出现，再把 Domain 判据补进 layered-codebase，而不是每个项目写一条私有记忆。

## 3. Feature 搬到一半

症状：`old/clip` 与 `new/media/clip` 同时存在；部分调用方已切换，旧文件仍被另一条路径引用；上次会话结束后没有续作入口。

一个 point 可以定为「让 clip compose 这一条链路只走新位置」，而不是「完成整个 media 迁移」。

本刀必须包括：

- compose 的真实调用方；
- import 与依赖检查；
- 该行为的测试归属；
- 旧 compose 入口的移除；
- 若模块关系已变，必要活文档同步。

如果本刀无法完成：

```text
当前真相：compose 新路径已启用；preview 仍走 old/clip
已完成：compose 调用方、测试、旧 compose 入口
剩余：preview 两个调用方与磁盘路径解析
下一步：先迁移 preview 的 workspace 调用方，再跑既有 Clip 真机路径
备忘位置：<目标仓现有 active brief 或 docs/issues 路径>
```

禁止只留下 `TODO: finish migration`，也不把「代码里能搜到旧目录」当作备忘系统。

## 4. 发现一个点，发现十个也只做所选点

审查 ConfigGateway 时同时发现：

1. Run 能读取 Storage 密钥；
2. UseCase 每次调用重复传稳定 db；
3. Provider 名称不统一。

本轮选「Run 只接收 RunConfig」后，另外两项只进「未做」。不能因为他们都沾「依赖」两个字就合并成一刀。

## 5. 没有可校准点也是成功

代码有重复，但两处规则语义不同；Service 很短，却真实拥有生命周期；目录不整齐，却没有错误依赖或变更痛点。此时输出：

```text
本轮无可校准点。
已排除：<看过的症状与证据>
未改代码。
```

单点校准的目标是减少持续漂移，不是保证每次运行都有 diff。
