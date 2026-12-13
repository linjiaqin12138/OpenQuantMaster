# S：快车道

适用于语义基本不动、改动面小。典型请求：改文案、内部 rename、修单点 bug、内部 DTO 改名但对外字段不变、一行修改加再生 OpenAPI。活文档同步本身不导致升档。

## 步骤

1. **复述范围**（一句）：改什么、不改什么；请求已无歧义可省略。
2. **必要时短时探索**：确认真是小面；发现多调用点、多契约或主路径受影响就停下升档。
3. **改代码**（若需要）：确认范围后读 layered-codebase。单文件级补丁由指挥者自己改；若派切片，走 [`pd-implement`](../roles/implement.md)。
4. **结构自检（写了码则必做）**：对照 layered-codebase `review-checklist.md`；吃不准或跨多层时派 [`pd-codereview`](../roles/codereview.md)。有阻塞先修再复审。
5. **同步活文档**：对外行为变化写 CHANGELOG；协议/配置形状变化同步 `contracts/current` 或生成物；模块关系未变不动 architecture。
6. **收尾**：按 DoD 自检，回复说明改了什么、如何验证。

## 边界

完整约束见 [`red-lines.md`](red-lines.md)。尤其不得为 S 新建完整 L 变更包走形式、回写 Frozen、静默改产品宪法，或夹带大重构。

## CHANGELOG 约定

- 用户可感知行为、对外字段/事件名、默认配置语义变化 → 写。
- 纯内部 rename、测试补充、格式化 → 可不写。
- 格式见 [`doc-model.md`](doc-model.md) 第 4 节。

## 完成标准

- 范围一致且不越界。
- 写了码则结构 checklist 已过，无未消化阻塞。
- CHANGELOG、现行契约与必要活文档该写已写。
- 回复说明改了什么、如何验证；写码是否做完不在本清单。
