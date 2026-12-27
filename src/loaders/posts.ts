import { readdir } from 'node:fs/promises';
import { basename, dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { glob, type Loader } from 'astro/loaders';

import { readTexPost } from './tex';

/** Keep MD/MDX on the native loader and render TeX through the same Markdown processor. */
export function postsLoader(base: string, texPosts: boolean): Loader {
  const markdown = glob({ pattern: '**/*.{md,mdx}', base });
  return {
    name: 'blog-posts',
    async load(context) {
      const { config, store, parseData, renderMarkdown, watcher, logger } = context;
      const root = fileURLToPath(config.root);
      const directory = join(root, base);

      for (const entry of store.values()) {
        if (entry.filePath?.endsWith('.tex')) store.delete(entry.id);
      }
      await markdown.load(context);
      // Astro logs and skips rendering errors in glob(). Never publish an empty article.
      for (const entry of store.values()) {
        if (entry.filePath?.endsWith('.md') && !entry.rendered) {
          throw new Error('Failed to render ' + entry.filePath + '. See the Markdown error above.');
        }
      }
      if (!texPosts) return;

      async function sync(path: string) {
        const id = basename(path, '.tex');
        const filePath = relative(root, path);
        if (!/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(id)) {
          throw new Error('Use a URL-friendly filename such as rc-filter.tex for ' + filePath);
        }
        const previous = store.get(id);
        if (previous && previous.filePath !== filePath) {
          throw new Error('Duplicate post slug in ' + previous.filePath + ' and ' + filePath);
        }
        try {
          const article = await readTexPost(path);
          const data = await parseData({ id, filePath: path, data: article.data });
          const rendered = await renderMarkdown(article.body, { fileURL: pathToFileURL(path) });
          store.set({
            id,
            data,
            body: article.body,
            filePath,
            rendered,
            assetImports: rendered.metadata?.imagePaths,
          });
        } catch (error) {
          throw new Error(filePath + ': ' + String(error), { cause: error });
        }
      }

      for (const file of await readdir(directory)) {
        if (file.endsWith('.tex')) await sync(join(directory, file));
      }
      if (!watcher) return;
      const isPost = (path: string) => dirname(path) === directory && path.endsWith('.tex');
      const reload = (path: string) => {
        if (isPost(path)) sync(path).catch((error) => logger.error(String(error)));
      };
      watcher.add(directory);
      watcher.on('add', reload);
      watcher.on('change', reload);
      watcher.on('unlink', (path) => {
        const id = basename(path, '.tex');
        if (isPost(path) && store.get(id)?.filePath === relative(root, path)) store.delete(id);
      });
    },
  };
}
