import { test, expect, type Locator } from '@playwright/test';

// 문서의 코드는 치는 글자 그대로 보이고, 한글은 낱말 단위로 줄을 바꾼다.

async function expectNoLigatures(target: Locator): Promise<void> {
    await expect(target).toHaveCSS('font-variant-ligatures', 'none');
}

test('본문과 표의 코드는 합자 없이 보인다', async ({ page }) => {
    await page.goto('/docs/language-reference/operators/');
    await expectNoLigatures(page.locator('td code', { hasText: '==' }).first());
    await expectNoLigatures(page.locator('.sl-markdown-content p code').first());
    await expectNoLigatures(page.locator('.expressive-code pre code').first());
});

test('실행 예제의 편집 칸과 출력은 합자 없이 보인다', async ({ page }) => {
    await page.goto('/docs/tutorials/advanced-exceptions/');
    const box = page.locator('.inline-playground').first();
    await box.scrollIntoViewIfNeeded();
    await expect(box.locator('xpath=ancestor::astro-island[1]')).not.toHaveAttribute('ssr', { timeout: 15_000 });
    await box.getByRole('button', { name: '편집' }).click();
    await box.locator('textarea').fill('출력("a == b, a != b")');
    await expectNoLigatures(box.locator('textarea'));

    await box.getByRole('button', { name: /^실행/ }).click();
    const output = box.locator('.output-content');
    await expect(output).toHaveText('a == b, a != b', { timeout: 15_000 });
    await expectNoLigatures(output);
});

test('휴대폰에서 표 머리가 글자마다 끊기지 않는다', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/docs/language-reference/operators/');
    await page.evaluate(() => document.fonts.ready);
    const header = await page.locator('.sl-markdown-content thead tr').first().boundingBox();
    expect(header!.height).toBeLessThan(60);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});
