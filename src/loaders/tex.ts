import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { promisify } from 'node:util';

import { load } from 'js-yaml';

const run = promisify(execFile);

/** Optional blog metadata lives in ordinary TeX comments above the preamble. */
export function texFrontmatter(source: string): Record<string, unknown> {
  const block = /^% *--- *\n((?:%.*\n)*?)% *--- *(?:\n|$)/.exec(
    source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n'),
  );
  if (!block) return {};
  const data = load(block[1].replace(/^% ?/gm, ''));
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Expected YAML key-value pairs in the TeX metadata');
  }
  return data as Record<string, unknown>;
}

/** Read a single article without running a TeX engine or allowing file includes. */
export async function readTexPost(filePath: string) {
  const source = await readFile(filePath, 'utf8');
  const metadata = texFrontmatter(source);
  const conversion = run(
    'pandoc',
    [
      '--sandbox',
      '--fail-if-warnings',
      '--from=latex+raw_tex',
      '--to=commonmark_x+tex_math_dollars-attributes',
      '--wrap=none',
      '--shift-heading-level-by=1',
      '--lua-filter=' + resolve('scripts/tex-post.lua'),
    ],
    { timeout: 30_000, maxBuffer: 16 * 1024 * 1024 },
  );
  conversion.child.stdin?.end(source);
  const { stdout } = await conversion;
  const newline = stdout.indexOf('\n');
  const { title, date } = JSON.parse(stdout.slice(0, newline));
  const data = { title, date, ...metadata, math: true };
  if (!data.title || !data.date) {
    throw new Error(
      'Set \\title{...} and \\date{YYYY-MM-DD} or supply title and date in % metadata',
    );
  }
  return { data, body: stdout.slice(newline + 1).trim() };
}
