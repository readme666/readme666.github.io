---
title: MineRAG 的哪些步骤在本地运行？
date: 2026-12-26
description: 从 Minecraft 中文 Wiki 的本地索引，到一条带出处的回答。
tags: [retrieval]
toc: false
---

假设你想知道村民什么时候能补货。问题很短，相关词条却可能还写了职业、工作站点和交易次数限制。把整篇文章交给模型，会带上大量无关的内容。

[MineRAG](/projects/minerag/) 先把 Wiki 拆成较短的段落，用多语言模型把每段话转换成向量，再用 FAISS 建立本地索引。下次提问时，这些计算结果可以直接复用。

收到问题后，同一个模型会把问题也转换成向量。FAISS 随后找出相近的段落。回答有误时，可以先检查这些段落。如果它们都没提到补货，生成模型就缺少回答问题的依据。

最后一步需要联网。问题和检索到的上下文会发给 DeepSeek API。MineRAG 把回答和引用一起展示出来，读者可以对照原文核实。

[数据处理流程和实现](https://github.com/readme666/minecraft-wiki-assistant)
