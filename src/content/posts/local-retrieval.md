---
title: What runs locally in MineRAG?
date: 2026-12-26
description: Following a question from the Chinese Minecraft Wiki index to a cited answer.
tags: [retrieval]
toc: false
---

Suppose you ask when a villager can restock. The question is short, but the relevant entry may also describe professions, job sites and trading limits. Sending an entire article would include a lot of unrelated text.

[MineRAG](/projects/minerag/) starts by splitting the wiki into smaller passages. A multilingual model converts each passage into a vector. FAISS stores the vectors in a local index, so this work can be reused across questions.

At query time the same model embeds the question. FAISS returns nearby passages. This is a useful place to start debugging a wrong answer. If none of those passages mentions restocking, the generator is missing the evidence it needs.

The last step happens online. The question and the retrieved context go to the DeepSeek API. MineRAG displays the answer alongside references so the reader can compare it with the source.

[Data pipeline and implementation](https://github.com/readme666/minecraft-wiki-assistant)
