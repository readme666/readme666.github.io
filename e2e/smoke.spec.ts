import { expect, test } from '@playwright/test';

for (const width of [390, 1280]) {
  test('English and Chinese at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('h1')).toHaveText('Chen Zhuo');
    const education = page.locator('section[aria-labelledby="education"]');
    const publications = page.locator('section[aria-labelledby="publications"]');
    await expect(education.getByRole('heading')).toHaveText('Education');
    await expect(education).toContainText('Integrated Circuits and Integrated Systems');
    await expect(education).toContainText('Starts August 2027');
    await expect(education).toContainText('Microelectronics and Solid-State Electronics');
    await expect(publications.getByRole('heading')).toHaveText('Publications');
    await expect(publications.getByRole('link', { name: /EAST Lab/ })).toHaveAttribute(
      'href',
      'https://sites.google.com/view/east-lab/publications',
    );
    await expect(page.getByRole('heading', { name: /latest posts/i })).toHaveCount(0);
    await expect(page.locator('.research')).toContainText('Mixer-first radios for quantum readout');
    await expect(page.getByRole('link', { name: 'EAST Lab', exact: true })).toHaveAttribute(
      'href',
      'https://sites.google.com/view/east-lab/',
    );
    await page.locator('button[data-light-toggle]:visible').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    if (width < 768) await page.locator('#navbar-toggler').click();
    await page.locator('nav a[href="/projects/"]:visible').click();
    await page.locator('main a[href="/projects/freenote/"]').click();
    await expect(page.locator('h1')).toHaveText('freenote');
    await page.locator('a[hreflang="zh-CN"]:visible').click();
    await expect(page).toHaveURL(/\/zh\/projects\/freenote\/$/);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByText('预测的笔画会保存吗？')).toBeVisible();
    await page.locator('nav a[href="/zh/"]:visible').first().click();
    await expect(education.getByRole('heading')).toHaveText('教育经历');
    await expect(education).toContainText('2027 年 8 月入学');
    await expect(publications.getByRole('heading')).toHaveText('学术论文');
    await expect(page.getByRole('heading', { name: '最新文章' })).toHaveCount(0);
    await expect(page.locator('.research')).toContainText('低功耗蓝牙');
    if (width < 768) await page.locator('#navbar-toggler').click();
    await page.locator('nav a[href="/zh/blog/"]:visible').click();
    await page.locator('main a[href="/zh/blog/local-retrieval/"]').click();
    await expect(page.locator('h1')).toContainText('哪些步骤');
    await page.locator('a[hreflang="en"]:visible').click();
    await expect(page.locator('h1')).toHaveText('What runs locally in MineRAG?');
    await page.locator('button[data-search-toggle]:visible').click();
    const search = page.locator('ninja-keys input').first();
    await expect(search).toBeVisible();
    await search.fill('freenote');
    await expect(page.locator('ninja-keys')).toContainText(/freenote/i);
    expect(errors).toEqual([]);
  });
}
