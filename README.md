# 大模型推理框架图解教材

一份可离线阅读的中文交互教材，从推理引擎、执行优化、服务架构到 DeepInfer 的公开实现。打开 [教材](大模型推理框架交互教材.html) 即可阅读；外部参考链接需要联网。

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
