# 行为红线（唯一权威）

本文是 product-delivery 的完整行为约束；flows、gates 与角色卡不得另立冲突规则。编码分层由 layered-codebase 拥有。

## 目录

- [必须先问再做](#必须先问再做)
- [对人交互与发现](#对人交互与发现)
- [文档与契约](#文档与契约)
- [体验产物](#体验产物)
- [写码、审查与验收](#写码审查与验收)
- [角色与编排](#角色与编排)
- [纠正与交付回复](#纠正与交付回复)

## 必须先问再做

- 判不准 S/M/L，或探索后发现改动面与口头范围不一致；升/降档前先停。
- 改 `product/` 宪法或 `architecture/spine` 扩展点。
- 新建顶层文档约定（改 `docs/` 根结构）且仓库尚未约定。
- 删除或大幅改写未 Frozen 但用户已确认过的 Demo/契约。
- 指代不清，例如合并到哪条分支、skill 权威路径放哪；禁止擅自选常见默认。
- 目标 Agent 宿主实际能力未知，却要设计监听、推送或进度通道。
- 可逆工作不拿来问人；不可逆操作仍须停。环境/依赖准备可先做，但须用户知情且不得 scaffold 业务。

## 对人交互与发现

- gate 未过不得写业务实现、扩大范围或「先跑一版再对齐」；仍在产品阶段就不得按编码规范开写。
- 「嗯 / 看看 / 差不多 / 先做着」不算明确确认；用户没反对也不算。
- Grill 一次一问，不抛长问卷；已确认、建议、待确认必须分开，推测不得写成事实。
- 能查就不问：官方文档、本仓库代码、现行契约可查的事实，不包装成对人的拍板题。
- 请人只确认一句意图、一次一条 A/B/C；不请人读 brief、契约、design 或 README。
- Grill 与 experience gate 必须用用户差异化句子回检，不套竞品/旧品类模板、导航或按钮文案。
- 不声称未调查或未实现的宿主、provider、model、通道能力；能力分类可用可配置参数档表达时，不用自由文本猜测或临时映射表。

## 文档与契约

- 不回写 Frozen 变更包正文，不推荐历史包作为现行产品说明。
- 对外契约变化必须同步现行契约/生成物；长期行为图必须提升到 `architecture/`。
- 代码与活文档冲突时，以代码为准修活文档并告知用户；CHANGELOG 只记用户可见或对外契约变化。
- 契约只留外部可感知事实：数据形状、错误码、HTTP/CLI/磁盘/WS/退出码；删重复、废稿、架构空谈与实现猜测。
- 禁止 `null` 占位键、无调用方 API、运行时快照进配置、为以后扩展堆字段。
- 配置 vs 运行快照、全局配置 vs 工程目录、可复用参数档与单次覆盖分开写。
- 角色边界未钉不写长协议；不默认 Agent 经 HTTP 调本机服务、直连第三方或自己充当执行器报进度；不预发明未经验证的通信开关。
- 共享对外形状变化须一次对齐 CLI/HTTP/Web/shared；同一 version 禁止双字段、双解析或无谓对象包装「软兼容」。对外兼容用显式 version → 分路 validation/parse。
- 项目专有的进程模型、热更新端口、模型档位等写目标仓库 `docs/conventions/project-rules.md`，不写进本 skill。
- 本 skill 维护的文档禁止手写「文件→摘要」索引；发现靠路径命名 + props + `scripts/list-doc-props.mjs`。
- 待修事项写 `docs/issues/`：带 frontmatter，不维护索引，关单删文件；由用户写，或用户叫 agent 写。

## 体验产物

- 先判断本期是否有可点 GUI 表面。无 GUI（CLI/API/配置/Provider-only、本期不改页面）禁止写或派 `prototypes/demo.html` / 整页可点 HTML，也不建空 `prototypes/`；用 ops-inventory + interaction。
- 有 GUI 的 L 整页或重做 Demo 默认派 `pd-experience`；小补丁可由主会话做，无 GUI 不派 HTML。
- 交互 Demo 只确认操作与文案心智，不是视觉规格或成品控件清单；演示专用控件须标「仅演示」，不得默认进入实现。
- 低保真体验 Demo 不录屏，也不用 agent-browser 点验；例外要视频时，须对齐成品 UI + HTML 动画，直接出动画页视频。
- 对用户给 Demo 路径与怎么点，不粘贴整页 HTML；无 GUI 给命令/操作句。

## 写码、审查与验收

- 只有用户明确确认可写码后才派 `pd-implement`；产品语义有歧义就停回 gate。
- L 合并 design 后、请用户开始写码前，必须派核对角色；无半页例外，未消化阻塞不得开写。
- 本期写了业务码，M/L 必须派 `pd-codereview`；S 至少按 layered-codebase checklist 自检，吃不准或跨层则派。任何档都不得带阻塞请人 Approve。
- `pd-codereview` 有阻塞时先修再复审；无阻塞后才派 `pd-accept`。无业务码可跳过审查。
- 有界面须有 `pd-accept` 证据包，无界面须有可复现脚本输出；不足不得说「待验收」。测试绿、审查无阻塞、agent 探路都不等于验收通过。
- 探路优先已有 verify/control 脚本，否则有界面用 agent-browser；不默认录屏。最终过/不过必须是人。
- 付费验收默认 trace：在 Provider 边界拦截出站请求并保存 request body，证据须说明「人触发 → 请求组好」。真调用的条件、模型、档位与次数只看项目 `project-rules.md`；没有允许规则就禁止为验收发付费请求。
- 人未说过，不 Frozen、不宣称完成、不把 CAP 标 Launch；冻结由指挥者做。

## 角色与编排

- 对外只用 `pd-discover`、`pd-experience`、`pd-contract`、`pd-design`、`pd-implement`、`pd-codereview`、`pd-accept`；不得宣布 gate 通过。
- kickoff 第一行：`Read <product-delivery 根绝对路径>/roles/<role>.md`。prompt 必含目标、输入路径、约束、已确认结论、输出路径、禁止事项与交回格式。
- 派 `pd-experience` 必须写明有/无 GUI；派 `pd-codereview` 必须给 layered-codebase 根与 diff 范围。
- 主会话只留决策与指针。L 的长 explore、整页 GUI Demo、契约起草、领域 design、定稿前核对、实现切片、写码后审查默认派；例外只由 `flows-L.md` 定义。
- 不为「显得规范」事事派：S/小补丁主会话独扛，M 按需派；M/L 写码后的 `pd-codereview` 不可跳过。
- 子代理不得再嵌套派发；交回短报告 + 路径，不把整份 HTML、大 diff 或长设计念进主会话。
- `arena`、`interrogate`、`swarm`、`tdd`、`create-verification-skill`、`maintain-verification-skill` 仅用户本轮点名后由人启动；指挥者不得代跑或自行 Read 上游全文。

## 纠正与交付回复

- 人说不过、打断，或同一纠正第二次：指挥者开会。跨项目机制改本 skill，项目禁令改该仓库 lint/schema/API；不写纪要，不原样重试，不只回答「记住了」。
- 交付回复给短证据指针：有界面给截图/settle/命令/generation，无界面给脚本命令与输出，付费边界给 trace；真调用须指出符合哪条项目规则。
- 有业务码时附 `pd-codereview` 无阻塞或阻塞已清的复审指针。
- 若适用，一行报 `brief Frozen，CAP-x Launch` 和本次改动的验收点；每个已回字母一行 `Dn=字母 仍成立，因为…`。
- 产品承诺交付 Agent SKILL 时，回复给权威路径及可选镜像。
