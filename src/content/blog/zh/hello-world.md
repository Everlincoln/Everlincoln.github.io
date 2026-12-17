---
title: 你好，世界
description: 第一篇文章，博客开张。
pubDate: 2026-12-17
tags: [随笔]
---

博客开张了。这是一篇示例文章，可以直接删掉。

## 怎么写新文章

在 `src/content/blog/zh/` 下新建一个 `.md` 文件，英文版放在 `src/content/blog/en/`，**用同一个文件名**，两篇就会自动互相链接。

```ts
const hello = (name: string) => `你好，${name}`;
```

> 推送到 `main` 分支后，GitHub Actions 会自动构建并发布。
