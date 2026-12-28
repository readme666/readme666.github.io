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

## Publishing PDF posts

1. Put a finished PDF directly in `src/content/posts/` (English) or `src/content-zh/posts/` (Chinese). For example, `rc-filter.pdf` creates a blog entry at `/blog/rc-filter/` and a downloadable original at `/files/rc-filter.pdf`. Chinese URLs start with `/zh/`.
2. Use a short filename with letters, numbers, hyphens or underscores and a lowercase `.pdf` extension. Avoid `tags.pdf` and names already used by other posts in the same language. To add a translation, use the same name in the other language directory. A post without a translation links to the other blog index.
3. Commit and push to `main`. GitHub Actions runs the PDF tests, builds both sites and deploys them to Pages. PDF.js runs on the site and loads only inside the reader. Readers can page through the document, zoom, select embedded text or download the original file.

A PDF by itself is enough. The title defaults to the embedded PDF title or the filename. The date comes from a filename prefix such as `2027-01-15-`, the PDF creation date, or the first Git commit that added the file, in that order. Uncommitted files with no date use their modification date for local preview.

To override the metadata, place an optional `rc-filter.yml` beside `rc-filter.pdf`.

```yaml
title: Measuring the cutoff of an RC low-pass filter
date: 2026-12-28
description: How probe capacitance changes the measured cutoff frequency.
tags: [circuits, rf]
```

The blog index, RSS and site search use the post metadata. Add a short description to make the document easier to find. Scanned pages do not receive OCR. Use unencrypted PDFs and embed fonts when exporting. A broken or password-protected PDF can stop the build.

Use `draft: true` or `hidden: true` to exclude the article and PDF from Pages. The source repository is public, so never commit a private document. Set `blog.pdfPosts` to `false` in `src/config/site.ts` to disable PDF posts. Markdown and MDX articles continue to work independently.
