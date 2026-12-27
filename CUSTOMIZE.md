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
