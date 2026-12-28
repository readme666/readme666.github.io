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

## PDF posts

Drop `rc-filter.pdf` into `src/content/posts/` for English or `src/content-zh/posts/` for Chinese and push to `main`. [Publishing instructions](CUSTOMIZE.md#publishing-pdf-posts)

将 PDF 放进英文目录 `src/content/posts/` 或中文目录 `src/content-zh/posts/`，推送到 `main` 即可发布。两种语言使用相同文件名就能互相切换。可以在 PDF 旁边添加同名 `.yml` 自定义标题、日期、摘要和标签。请只提交允许公开的文件。
