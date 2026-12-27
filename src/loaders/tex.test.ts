// @vitest-environment node
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it, vi } from 'vitest';

import config from '../../astro.config.mjs';
import { readTexPost } from './tex';

const renderer = await config.markdown!.processor!.createRenderer({ syntaxHighlight: false });

describe('blog math', () => {
  it.each(['en', 'zh'])(
    'renders the %s sample with MathML, a TOC and equation links',
    async (locale) => {
      const { data, body } = await readTexPost('examples/' + locale + '/rc-filter.tex');
      expect(data.date).toBe('2026-12-01');
      expect(data).toMatchObject({ tags: ['rf', 'circuits'] });
      expect(data.title).toContain('RC');
      const { code, metadata } = await renderer.render(body);
      expect(metadata.headings.map((heading) => heading.depth)).toEqual([2, 3]);
      expect(code.match(/class="katex"/g)).toHaveLength(12);
      expect(code.match(/class="katex-display"/g)).toHaveLength(3);
      expect(code.match(/<math /g)).toHaveLength(12);
      expect(code).toContain('id="tex-display-1"');
      expect(code).toContain('href="#tex-display-1">(1)</a>');
      expect(code).toContain('class="eqn-num"');
      expect(code).not.toMatch(/\\label|\\eqref|\\fc|katex-error/);
    },
  );

  it('supports forward references and skips unnumbered align rows', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'tex-post-'));
    try {
      const path = join(dir, 'align.tex');
      await writeFile(
        path,
        [
          '% ---',
          '% title: Test',
          '% date: "2026-12-01"',
          '% ---',
          'See \\eqref{eq:b} and \\ref{eq:c}.',
          '\\begin{align}',
          'a &= 0 \\notag \\\\',
          'b &= \\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}\\label{eq:b} \\\\',
          'c &= 2 \\label{eq:c}',
          '\\end{align}',
        ].join('\n'),
      );
      const { body } = await readTexPost(path);
      const { code } = await renderer.render(body);
      expect(code).toContain('href="#tex-display-1">(1)</a>');
      expect(code).toContain('href="#tex-display-1">2</a>');
      expect(code.match(/class="eqn-num"/g)).toHaveLength(2);
      await writeFile(path, 'Text \\unknowncommand{important content}.');
      await expect(readTexPost(path)).rejects.toThrow('Unsupported LaTeX in article body');
      await writeFile(path, 'See \\eqref{eq:missing}.');
      await expect(readTexPost(path)).rejects.toThrow('Unknown equation label');
    } finally {
      await rm(dir, { recursive: true });
    }
  });

  it('keeps Markdown math out of code and keeps formula headings readable', async () => {
    const md = [
      '## Cutoff $f_c$',
      '',
      '$$x^2$$',
      '',
      '$$',
      '\\frac{1}{RC}',
      '$$',
      '',
      '`$x$`',
    ].join('\n');
    const { code, metadata } = await renderer.render(md);
    expect(metadata.headings[0].text).toBe('Cutoff f_c');
    expect(code.match(/class="katex-display"/g)).toHaveLength(2);
    expect(code).toContain('<code>$x$</code>');
  });

  it('rejects malformed formulas instead of publishing red error text', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      await expect(renderer.render('$\\unknownmacro{x}$')).rejects.toThrow('KaTeX parse error');
    } finally {
      errors.mockRestore();
    }
  });
});
