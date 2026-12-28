import { existsSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { basename, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { glob, type Loader } from 'astro/loaders';

import { readPdfPost } from './pdf';

/** Keep MD/MDX on the native loader and add PDFs without treating binary files as Markdown. */
export function postsLoader(base: string, pdfPosts: boolean): Loader {
  const markdown = glob({ pattern: '**/*.{md,mdx}', base });
  return {
    name: 'blog-posts',
    async load(context) {
      const { config, store, parseData, watcher, logger } = context;
      const root = fileURLToPath(config.root);
      const directory = join(root, base);

      for (const entry of store.values()) {
        if (entry.filePath?.endsWith('.pdf')) store.delete(entry.id);
      }
      await markdown.load(context);
      // Astro logs and skips rendering errors in glob(). Never publish an empty article.
      for (const entry of store.values()) {
        if (entry.filePath?.endsWith('.md') && !entry.rendered) {
          throw new Error('Failed to render ' + entry.filePath + '. See the Markdown error above.');
        }
      }
      if (!pdfPosts) return;

      async function sync(path: string) {
        const id = basename(path, '.pdf');
        const filePath = relative(root, path);
        if (id === 'tags' || !/^[\p{L}\p{N}][\p{L}\p{N}_-]*$/u.test(id)) {
          throw new Error('Use a URL-friendly filename such as rc-filter.pdf for ' + filePath);
        }
        const previous = store.get(id);
        if (previous && previous.filePath !== filePath) {
          throw new Error('Duplicate post slug in ' + previous.filePath + ' and ' + filePath);
        }
        try {
          const data = await parseData({ id, filePath: path, data: await readPdfPost(path) });
          store.set({ id, data, filePath });
        } catch (error) {
          throw new Error(filePath + ': ' + String(error), { cause: error });
        }
      }

      for (const file of await readdir(directory)) {
        if (file.endsWith('.pdf')) await sync(join(directory, file));
      }
      if (!watcher) return;
      const reload = (path: string) => {
        if (dirname(path) !== directory || !/\.(pdf|yml)$/.test(path)) return;
        const pdf = path.replace(/\.yml$/, '.pdf');
        const id = basename(pdf, '.pdf');
        if (existsSync(pdf)) {
          sync(pdf).catch((error) => logger.error(String(error)));
        } else if (store.get(id)?.filePath === relative(root, pdf)) {
          store.delete(id);
        }
      };
      watcher.add(directory);
      watcher.on('add', reload);
      watcher.on('change', reload);
      watcher.on('unlink', reload);
    },
  };
}
