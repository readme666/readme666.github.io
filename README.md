# Chen Zhuo

[English](https://readme666.github.io/) · [中文](https://readme666.github.io/zh/)

A bilingual personal website built with [Astro](https://astro.build/) and [as-folio 2.0.1](https://github.com/dadangnh/as-folio/tree/6a30d3e). The original template is distributed under the [MIT license](LICENSE).

## Local preview

Use Node 24 and Yarn 4.13 through Corepack.

```sh
corepack enable
yarn install --immutable
yarn check
yarn build
yarn preview
```

The preview serves both languages. Run `yarn dev` for live editing in English or `ASTRO_BASE=/zh yarn dev` for Chinese.
On systems with a custom libvips installation, set `SHARP_IGNORE_GLOBAL_LIBVIPS=1` before installing dependencies.

## Publishing

Push your commits to `main` to publish both languages. [GitHub Actions](https://github.com/readme666/readme666.github.io/actions/workflows/deploy.yml) builds the site, checks both homepages and the search index, then deploys `dist/` directly to GitHub Pages.

To redeploy the latest remote `main` without a new commit, run `yarn deploy` with GitHub CLI signed in or use **Run workflow** in Actions.

See [CUSTOMIZE.md](CUSTOMIZE.md) for the content structure.

## TeX posts

[Publishing instructions](CUSTOMIZE.md#publishing-tex-posts) · [English example](examples/en/rc-filter.tex) · [中文示例](examples/zh/rc-filter.tex)

中文说明：复制示例到 `src/content/posts/`（英文）或 `src/content-zh/posts/`（中文），用小写英文文件名，例如 `rc-filter.tex`。修改 `\title`、`\date{YYYY-MM-DD}` 和正文，推送到 `main` 即可发布。两种语言使用相同文件名可以互相切换。本地预览 TeX 文章需要 Pandoc 3.15，GitHub Actions 会自动安装。Markdown 和 MDX 也可以直接使用 `$...$` 和独立成段的 `$$...$$`。
