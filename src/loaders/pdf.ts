import { execFile } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { basename } from 'node:path';
import { promisify } from 'node:util';

import { load } from 'js-yaml';

/** Optional metadata uses the same filename as the document, with a .yml extension. */
export function pdfSettings(path: string): Record<string, unknown> {
  const file = path.replace(/\.pdf$/, '.yml');
  if (!existsSync(file)) return {};
  const data = load(readFileSync(file, 'utf8'));
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Expected YAML key-value pairs in ' + file);
  }
  return data as Record<string, unknown>;
}

async function addedDate(path: string) {
  // A fresh Pages checkout changes mtime. Prefer the date the file entered Git.
  const args = ['log', '-1', '--diff-filter=A', '--format=%as', '--', path];
  const commit = await promisify(execFile)('git', args).catch(() => undefined);
  return commit?.stdout.trim() || (await stat(path)).mtime.toISOString().slice(0, 10);
}

export async function readPdfPost(path: string) {
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const options = pdfSettings(path);
  const id = basename(path, '.pdf');
  const bytes = await readFile(path);
  const size = bytes.length;
  const task = getDocument({ data: new Uint8Array(bytes), stopAtErrors: true });
  try {
    const doc = await task.promise;
    const { info } = await doc.getMetadata();
    const { Title, CreationDate } = info as { Title?: string; CreationDate?: string };
    const title = Title?.trim().replace(/^untitled$/i, '');
    const filenameDate = /^(\d{4}-\d{2}-\d{2})-/.exec(id)?.[1];
    // Preserve the PDF author's calendar day, independent of the build timezone.
    const created = /^D:(\d{4})(\d{2})(\d{2})/
      .exec(CreationDate ?? '')
      ?.slice(1)
      .join('-');
    const fallbackTitle = id.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/[-_]+/g, ' ');
    return {
      ...options,
      title: options.title ?? (title || fallbackTitle),
      date: options.date ?? filenameDate ?? created ?? (await addedDate(path)),
      pdf: { pages: doc.numPages, bytes: size },
      distill: false,
    };
  } finally {
    await task.destroy();
  }
}
