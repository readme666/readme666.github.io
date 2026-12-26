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

Push source changes to `main`. Run `yarn deploy` from a clean checkout to rebuild and publish the contents of `dist/` to the `gh-pages` branch of `origin`. GitHub Pages serves the root of that branch. Pushing to `main` alone does not publish.

See [CUSTOMIZE.md](CUSTOMIZE.md) for the content structure.
