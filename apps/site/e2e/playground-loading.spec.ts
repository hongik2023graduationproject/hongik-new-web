import { test, expect } from '@playwright/test';

test.describe('playground 첫 로딩', () => {
    test('스크립트를 받기 전에 머리글이 보이고 예제 코드는 보이지 않는다', async ({ browser }) => {
        const page = await browser.newPage({ javaScriptEnabled: false });
        await page.goto('/playground/');
        const header = page.locator('header');
        await expect(header).toBeVisible();
        await expect(header.getByTitle('홍익 소개로 가기')).toBeVisible();
        await expect(header.getByRole('link', { name: '문서' })).toBeVisible();
        await expect(page.locator('body')).not.toContainText('명단');
        await expect(page.locator('noscript p')).toBeVisible();
        await expect(page.getByText('불러오는 중...')).toBeHidden();
        await page.close();
    });

    test('에디터를 받는 동안 공유 받은 코드를 읽기 전용으로 보여 준다', async ({ page }) => {
        let release: () => void = () => undefined;
        const held = new Promise<void>((resolve) => (release = resolve));
        await page.route('**/_astro/monaco.*.js', async (route) => {
            await held;
            await route.continue();
        });
        await page.goto(`/playground/?code=${encodeURIComponent('출력("첫째")\n출력("둘째")')}`, { waitUntil: 'commit' });
        const preview = page.getByLabel('불러오는 중인 코드');
        await expect(preview).toContainText('출력("첫째")');
        await expect(preview).toContainText('출력("둘째")');
        await expect(preview).not.toContainText('명단');
        await expect(page.getByText('에디터를 불러오는 중...')).toBeVisible();
        await expect(page.locator('header')).toHaveCount(1);
        const secondLine = await preview.getByText('출력("둘째")').boundingBox();

        await page.locator('[data-onboarding="run-button"]').click();
        await expect(page.getByRole('log', { name: '콘솔 출력' })).toContainText('둘째', { timeout: 15_000 });

        release();
        const line = page.locator('.monaco-editor .view-line').nth(1);
        await expect(line).toBeVisible({ timeout: 15_000 });
        await expect(preview).toHaveCount(0);
        const mountedLine = await line.locator('span').first().boundingBox();
        expect(Math.abs(mountedLine!.x - secondLine!.x)).toBeLessThanOrEqual(2);
        expect(Math.abs(mountedLine!.y - secondLine!.y)).toBeLessThanOrEqual(2);
    });
});
