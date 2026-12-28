import { readFile } from 'node:fs/promises';

import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

/** Only publish the original bytes of visible PDF posts. */
export async function getStaticPaths() {
  const posts = await getCollection('posts', (post) =>
    Boolean(
      post.data.pdf && post.filePath?.endsWith('.pdf') && !post.data.hidden && !post.data.draft,
    ),
  );
  return posts.map((post) => ({
    params: { slug: post.id },
    props: { path: post.filePath },
  }));
}

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await readFile(props.path)), {
    headers: { 'Content-Type': 'application/pdf' },
  });
