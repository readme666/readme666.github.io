# Editing the site

- Update identity, navigation, feature switches and translated labels in `src/config/site.ts`. The `languageSwitch` flag controls the language link in both navigation layouts.
- Edit the English bio in `src/data/about.mdx` and the Chinese version in `src/data/about.zh.mdx`. Replace `public/assets/img/profile.png` to change the profile image.
- Update degree names, schools, links and enrollment status in `education.programs` in `src/config/site.ts`. The `education.enabled` flag controls the section.
- Add personal publications to `src/data/papers.bib`. Both homepages show entries with titles in descending order by year, with links from `html`, `url` or `doi`. No `selected` flag is needed. Configure the section, empty message and separate lab link under `publications` in `src/config/site.ts`.
- The `latestPosts.enabled` flag is off. The blog remains available from the navigation menu in both languages.
- Edit both translations of the research topics in `src/config/site.ts`. Set `research.enabled` to hide or show the section. The news archive remains available when `announcements.enabled` is off.
- Add Markdown files under `src/content/{posts,projects,announcements}` and matching translations in `src/content-zh/`. Keep filenames, dates and tag slugs identical so archive and language links match.
- Each locale builds separately. Write site links relative to the domain root, e.g. `/projects/freenote/`. Astro prefixes Chinese links with `/zh`. Search indexes both locales after the build.
- Keep draft notes outside the published content directories. The public source repository includes the Markdown itself.
- For the original theme and its optional academic sections, see the [as-folio documentation](https://github.com/dadangnh/as-folio/blob/6a30d3e/CUSTOMIZE.md).

## Publishing TeX posts

Start with the [English example](examples/en/rc-filter.tex) or [中文示例](examples/zh/rc-filter.tex).
Copy the file to `src/content/posts/` for English or `src/content-zh/posts/` for Chinese.
Use a filename such as `rc-filter.tex` directly in the posts directory. The filename becomes the URL slug.
Choose a unique slug per language using lowercase letters, digits, hyphens or underscores.
Use the same slug for translations. If the translation is missing, the language switch on the
article opens the blog index in the other language.

```tex
% ---
% tags: [rf, circuits]
% description: How resistance and capacitance set the cutoff frequency.
% ---
\documentclass{article}
\usepackage{amsmath}
\title{The RC cutoff frequency}
\date{2026-12-01}
\begin{document}
\section{Cutoff}
The time constant is \(\tau = RC\).
\begin{equation}
  f_c = \frac{1}{2\pi\tau} \label{eq:cutoff}
\end{equation}
By \eqref{eq:cutoff}, doubling \(R\) halves \(f_c\) when \(C\) is fixed.
\end{document}
```

- Use a plain-text title and an ISO date. Optional YAML comments at the very top accept the same fields as Markdown, including `title`, `date`, `tags`, `description`, `toc: false` and `draft: true`. Comment metadata takes precedence. Committed drafts are still public in Git.
- Pandoc reads a single file and expands common `\newcommand` definitions. `\section` and `\subsection` populate the table of contents. Use `$…$` or `\(…\)` for inline math and `\[…\]`, `equation`, `align` or `gather` for displays. Use `\label` inside numbered equations with `\eqref` or `\ref` in the surrounding prose. Use `aligned` inside `equation` for one number across multiple lines.
- Use LaTeX that Pandoc can read and math that KaTeX can render. Cross-references are for equations only. Unsupported raw body commands can stop the build. The converter does not load custom style files, follow `\input` or `\include`, run BibTeX or compile TikZ. Export diagrams as SVG or PNG in `public/assets/img/` and reference them with `\includegraphics{/assets/img/plot.svg}`. For complex typesetting, link to a compiled PDF.
- Markdown and MDX also render KaTeX automatically. Use `$f_c$` for inline math and `$$` on separate lines around a display. No frontmatter switch is required. Code spans and code fences marked `tex` show source.
- For local preview with TeX files or to run the tests, install Pandoc 3.15 with Lua support. Run `yarn dev` or `ASTRO_BASE=/zh yarn dev` for the language you are editing. Push to `main` to publish. GitHub Actions installs Pandoc, tests the examples, then builds and deploys both languages. A KaTeX parse error stops publication. See the build log for the file and formula.
- Set `blog.texPosts` to `false` in `src/config/site.ts` to skip TeX articles. The examples in `examples/` are test fixtures and are never included in the blog automatically.
