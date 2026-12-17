# Everlincoln.github.io

个人博客，基于 [Astro](https://astro.build)，中英双语，部署在 GitHub Pages。

## 本地运行

```bash
npm install
npm run dev     # http://localhost:4321
npm run build   # 产物在 dist/
```

## 写文章

- 中文：`src/content/blog/zh/<slug>.md` → `/posts/<slug>/`
- 英文：`src/content/blog/en/<slug>.md` → `/en/posts/<slug>/`
- 中英文用**同一个文件名**，页面上会自动出现切换链接。
- frontmatter：

```yaml
---
title: 标题
description: 一句话摘要（可选）
pubDate: 2026-12-17
tags: [tag1, tag2]
draft: false   # true 时只在本地 dev 显示
---
```

## 修改站点信息

- 名称、简介、导航文字：`src/i18n/ui.ts`
- 作者、GitHub、邮箱：`src/consts.ts`
- 关于页：`src/views/About.astro`
- 样式：`src/styles/global.css`

## 部署

推送到 `main` 后由 `.github/workflows/deploy.yml` 自动构建发布。
首次需要在仓库 Settings → Pages → Source 选 **GitHub Actions**。
