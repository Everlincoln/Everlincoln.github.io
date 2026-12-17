---
title: Hello, World
description: First post — the blog is live.
pubDate: 2026-12-17
tags: [notes]
---

The blog is live. This is a sample post — feel free to delete it.

## Writing a new post

Add a `.md` file under `src/content/blog/en/`. Put the Chinese version under `src/content/blog/zh/` **with the same filename** and the two will link to each other.

```ts
const hello = (name: string) => `Hello, ${name}`;
```

> Push to `main` and GitHub Actions builds and deploys the site.
