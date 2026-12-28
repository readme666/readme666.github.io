// @vitest-environment node
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { readPdfPost } from './pdf';

// Build a one-page test document in memory. No sample article is published.
function fixture(info: string) {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 400] /Resources << >> >>',
    '<< ' + info + ' >>',
  ];
  let pdf = '%PDF-1.4\n';
  let xref = 'xref\n0 5\n0000000000 65535 f \n';
  for (const [i, object] of objects.entries()) {
    xref += String(pdf.length).padStart(10, '0') + ' 00000 n \n';
    pdf += i + 1 + ' 0 obj\n' + object + '\nendobj\n';
  }
  return (
    pdf +
    xref +
    'trailer\n<< /Root 1 0 R /Info 4 0 R /Size 5 >>\nstartxref\n' +
    pdf.length +
    '\n%%EOF\n'
  );
}

describe('PDF posts', () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'blog-pdf-'));
  });
  afterEach(async () => {
    await rm(dir, { recursive: true });
  });

  it('reads a standalone PDF and keeps its original calendar date', async () => {
    const pdf = fixture("/Title (RC filter) /CreationDate (D:20261228060000+08'00')");
    const path = join(dir, 'circuit.pdf');
    await writeFile(path, pdf);
    expect(await readPdfPost(path)).toMatchObject({
      title: 'RC filter',
      date: '2026-12-28',
      pdf: { pages: 1, bytes: pdf.length },
    });
  });

  it('falls back to the filename and lets optional YAML override it', async () => {
    const base = join(dir, '2026-12-01-rc-filter');
    await writeFile(base + '.pdf', fixture('/Title (untitled)'));
    expect(await readPdfPost(base + '.pdf')).toMatchObject({
      title: 'rc filter',
      date: '2026-12-01',
    });
    await writeFile(
      base + '.yml',
      'title: 低通滤波器\ndate: "2026-12-20"\ntags: [rf]\ndraft: true\n',
    );
    expect(await readPdfPost(base + '.pdf')).toMatchObject({
      title: '低通滤波器',
      date: '2026-12-20',
      tags: ['rf'],
      draft: true,
      pdf: { pages: 1 },
    });
  });

  it('stops the build on an empty document', async () => {
    const path = join(dir, 'bad.pdf');
    await writeFile(path, '');
    await expect(readPdfPost(path)).rejects.toThrow();
  });
});
