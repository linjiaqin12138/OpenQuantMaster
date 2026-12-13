# pstack 可选入口

本 skill 不内嵌、不预读 pstack 原文。上游：[cursor/plugins/pstack](https://github.com/cursor/plugins/tree/main/pstack)（审计时版本 0.15.43，MIT）。

以下工具可能成本高、修改 harness 或替人做品味判断，只能由用户本轮用 `/` 挂上或明确点名后启动：

- `arena`
- `interrogate`
- `swarm`
- `tdd`
- `create-verification-skill`
- `maintain-verification-skill`

指挥者可提示这些入口，但不得代跑，不得从仓库内副本读取全文。本机未安装对应工具时，直接说明能力缺失，不以旧摘录替代。product-delivery 自己的 gate、S/M/L、文档寿命与证据规则以本 skill 为准。
