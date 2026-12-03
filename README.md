# 大模型推理框架图解教材

一份可离线阅读的中文交互教材，从推理引擎、执行优化、服务架构到 DeepInfer 的公开实现。打开 [教材](大模型推理框架交互教材.html) 即可阅读；外部参考链接需要联网。


![离线教材首页，显示阅读目录与从推理引擎到 DeepInfer 的路线](docs/images/reader.png)

## 教材内容

| 部分 | 主要内容 |
| --- | --- |
| [推理引擎](docs/01_推理引擎.md) | 从一个请求进入引擎到输出，理解 prefill、decode 和 KV cache。 |
| [执行优化](docs/02_执行优化.md) | 比较调度、注意力与内存管理、投机解码等机制。 |
| [推理服务](docs/03_推理服务.md) | 观察并行、请求调度和 prefill/decode 分离如何影响服务。 |
| [DeepInfer](docs/04_DeepInfer.md) | 对照固定版本的源码理解系统组件与实现取舍。 |

阅读器提供目录、章节搜索和术语释义。交互实验可以逐步观察不同调度下的排队与生成过程，也可以操作 KV cache 示例中的分叉和写时复制。

![KV cache 实验展示共享前缀、逻辑序列和物理块的映射及写时复制](docs/images/kv-cache.png)

## 构建

需要 Node.js 20 或更新版本：

```sh
npm ci
npm run build
```

正文位于 `docs/`，交互及样式位于 `web/`，构建脚本生成独立 HTML。

## 引用与范围

DeepInfer 章节分析固定于 [DeepInfer 提交 9bd9cf2](https://github.com/deepseek-ai/DeepInfer/tree/9bd9cf243fc53ef9afbf8f04d391d989117d6ab9)。教材包含上游源码摘录；DeepInfer 以 Apache 2.0 发布，许可文本见 `third-party/DeepInfer-APACHE-2.0.txt`。正文保留了原始文件链接。图解是教学示意，不能视为性能实测或完整生产系统实现。

本项目原创内容以 [MIT License](LICENSE) 发布；上游源码摘录仍按其 Apache 2.0 许可使用。
