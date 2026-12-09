import { test, expect } from '@playwright/test';

// 빌드된 정적 사이트(astro preview)에서 플레이그라운드가 뜨고 WASM으로 실행되는지 본다.
// 실행 전 WASM 산출물이 public/에 있어야 한다(WASM_DEST=apps/site/public ./scripts/sync-wasm.sh).

test.beforeEach(async ({ context }) => {
    await context.addInitScript(() => localStorage.setItem('onboarding-completed', 'true'));
});

test.describe('playground smoke', () => {
    test('로드 시 핵심 UI가 렌더링된다', async ({ page }) => {
        await page.goto('/playground/');
        await expect(page.locator('[data-onboarding="run-button"]')).toBeVisible();
        await expect(page.getByText('콘솔', { exact: false }).first()).toBeVisible();
        await expect(page.locator('.monaco-editor').first()).toBeVisible({ timeout: 15_000 });
    });

    test('코드를 WASM으로 실행해 콘솔에 출력한다', async ({ page }) => {
        const code = '출력("안녕")';
        await page.goto(`/playground/?code=${encodeURIComponent(code)}`);
        await page.locator('.monaco-editor .view-lines').first().waitFor({ timeout: 15_000 });
        await page.locator('[data-onboarding="run-button"]').click();
        const finished = page.getByText('실행 시간:', { exact: false });
        await expect(finished).toBeVisible({ timeout: 15_000 });
        // 콘솔 출력은 <pre> 안에 찍힌다 (에디터의 '안녕'과 구분).
        await expect(page.locator('pre').filter({ hasText: '안녕' }).first()).toBeVisible();
    });

    test('실행 중에 중지하면 중단을 알리고 다시 실행할 수 있다', async ({ page }) => {
        // 재귀 피보나치 27은 약 0.7초 걸려 그사이에 중지를 누를 수 있고, 느린 CI에서도 5초 제한 안에 끝난다.
        const code = '함수 피보(정수 n) -> 정수:\n    만약 n < 2 라면:\n        리턴 n\n    리턴 피보(n - 1) + 피보(n - 2)\n\n출력(피보(27))';
        await page.goto(`/playground/?code=${encodeURIComponent(code)}`);
        await page.locator('.monaco-editor .view-lines').first().waitFor({ timeout: 15_000 });
        await page.locator('[data-onboarding="run-button"]').click();
        await page.getByRole('button', { name: /중지/ }).click();
        await expect(page.locator('pre').filter({ hasText: '[실행이 중단되었습니다]' }).first()).toBeVisible();

        await page.locator('[data-onboarding="run-button"]').click();
        await expect(page.locator('pre').filter({ hasText: '196418' }).first()).toBeVisible({ timeout: 15_000 });
    });

    test('외부 호스트(CDN)로 요청하지 않는다', async ({ page, baseURL }) => {
        const origin = new URL(baseURL!).origin;
        const external: string[] = [];
        page.on('request', (r) => {
            const url = r.url();
            if (/^https?:/.test(url) && !url.startsWith(origin)) external.push(url);
        });
        await page.goto('/playground/');
        await page.locator('.monaco-editor .view-lines').first().waitFor({ timeout: 15_000 });
        await page.waitForLoadState('networkidle');
        expect(external).toEqual([]);
    });
});
