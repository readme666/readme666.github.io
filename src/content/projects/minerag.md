---
title: MineRAG
description: A question-answering assistant for the Chinese Minecraft Wiki with local retrieval and source citations.
github: readme666/minecraft-wiki-assistant
importance: 2
---

## Asking a question

Try asking when villagers can restock their trades. MineRAG retrieves passages from the Chinese Minecraft Wiki, then uses them to generate an answer. The references let you check the conditions and game versions in the original articles.

## What runs locally?

The data pipeline cleans and splits wiki pages on your machine. A multilingual embedding model turns the passages and questions into vectors. FAISS finds passages close to the question in the local index.

Generating an answer requires an internet connection. The question and retrieved passages go to the DeepSeek API. The interface includes source references, token counts and a cost estimate.

## Interfaces

A Tauri desktop app connects to a FastAPI backend. A command-line interface also lets you try queries and inspect retrieval results.
