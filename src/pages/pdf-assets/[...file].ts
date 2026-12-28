import { readdir, readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

// Keep the worker, CJK character maps, fallback fonts and image decoders local.
// Resolve only known package files. Browser requests never supply filesystem paths.
export async function getStaticPaths() {
  const posts = await getCollection(
    'posts',
    (p) => !!p.data.pdf && !p.data.hidden && !p.data.draft,
  );
  if (!posts.length) return [];
  const root = 'node_modules/pdfjs-dist';
  const assets = new Map([
    ['pdf.worker.js', 'legacy/build/pdf.worker.min.mjs'],
    ['LICENSE', 'LICENSE'],
  ]);
  for (const dir of ['cmaps', 'standard_fonts', 'iccs', 'wasm']) {
    for (const file of await readdir(join(root, dir))) {
      const key = dir + '/' + file;
      assets.set(key, key);
    }
  }
  return Array.from(assets, ([file, source]) => ({
    params: { file },
    props: { path: join(root, source) },
  }));
}

export const GET: APIRoute = async ({ props }) => {
  const types: Record<string, string> = {
    '.mjs': 'text/javascript',
    '.js': 'text/javascript',
    '.wasm': 'application/wasm',
  };
  return new Response(new Uint8Array(await readFile(props.path)), {
    headers: { 'Content-Type': types[extname(props.path)] ?? 'application/octet-stream' },
  });
};
