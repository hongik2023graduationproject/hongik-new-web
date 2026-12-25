import { test, expect, type Page } from '@playwright/test';

const theme = (page: Page) => page.evaluate(() => document.documentElement.dataset.theme);
const stored = (page: Page, key: string) => page.evaluate((name) => localStorage.getItem(name), key);

async function openPlayground(page: Page): Promise<void> {
    await page.goto('/playground/');
    await page.locator('.monaco-editor .view-lines').first().waitFor({ timeout: 15_000 });
}

test.describe('playground 테마', () => {
    test.use({ colorScheme: 'light' });

    test('문서에서 고른 테마로 열린다', async ({ page }) => {
        await page.goto('/docs/');
        await page.locator('starlight-theme-select select').first().selectOption('dark');
        await openPlayground(page);
        expect(await theme(page)).toBe('dark');
        await expect(page.locator('.monaco-editor').first()).toHaveCSS('background-color', 'rgb(19, 19, 20)');
    });

    test('플레이그라운드에서 고른 테마로 바로 문서가 열린다', async ({ page }) => {
        await openPlayground(page);
        await page.getByRole('button', { name: '다크 모드' }).click();
        await page.getByRole('link', { name: '문서' }).click();
        await page.waitForURL('**/docs/');
        expect(await theme(page)).toBe('dark');
    });

    test('고르지 않으면 시스템 설정을 따르고 아무것도 저장하지 않는다', async ({ page }) => {
        await openPlayground(page);
        await page.waitForTimeout(500);
        expect(await theme(page)).toBe('light');
        expect(await stored(page, 'starlight-theme')).toBeNull();
        expect(await stored(page, 'hongik-playground-theme')).toBeNull();
    });

    test('앱을 받기 전에도 고른 테마로 보인다', async ({ page }) => {
        await page.addInitScript(() => localStorage.setItem('starlight-theme', 'dark'));
        await page.route('**/_astro/PlaygroundApp.*.js', () => undefined);
        await page.goto('/playground/', { waitUntil: 'commit' });
        await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(11, 11, 12)');
        expect(await theme(page)).toBe('dark');
    });
});
