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

    test('에디터가 뜨는 사이에 테마가 바뀌어도 에디터가 새 테마를 따른다', async ({ page }) => {
        await page.addInitScript(() => {
            localStorage.setItem('starlight-theme', 'dark');
            new MutationObserver((_, observer) => {
                // 에디터 라이브러리가 자리를 만들고 아직 에디터를 띄우지 않은 때다.
                if (!document.querySelector('section > div') || document.querySelector('.monaco-editor')) return;
                observer.disconnect();
                localStorage.setItem('starlight-theme', 'light');
                window.dispatchEvent(new StorageEvent('storage'));
            }).observe(document, { childList: true, subtree: true });
        });
        await openPlayground(page);
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
        await expect(page.locator('.monaco-editor').first()).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    });

    test('앱을 받기 전에도 고른 테마로 보인다', async ({ page }) => {
        await page.addInitScript(() => localStorage.setItem('starlight-theme', 'dark'));
        await page.route('**/_astro/PlaygroundApp.*.js', () => undefined);
        await page.goto('/playground/', { waitUntil: 'commit' });
        await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(11, 11, 12)');
        expect(await theme(page)).toBe('dark');
    });

    test('열어 둔 플레이그라운드가 다른 탭에서 고른 테마와 시스템 설정을 따라간다', async ({ page, context }) => {
        await openPlayground(page);
        await page.emulateMedia({ colorScheme: 'dark' });
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

        const docs = await context.newPage();
        await docs.goto('/docs/');
        await docs.locator('starlight-theme-select select').first().selectOption('light');
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
        await docs.locator('starlight-theme-select select').first().selectOption('auto');
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    });

    test('시스템과 다른 테마를 골라도 주소창 색이 화면 바탕과 같다', async ({ page }) => {
        await openPlayground(page);
        await page.getByRole('button', { name: '다크 모드' }).click();
        for (const tag of await page.locator('meta[name="theme-color"]').all()) await expect(tag).toHaveAttribute('content', '#0b0b0c');
    });
});
