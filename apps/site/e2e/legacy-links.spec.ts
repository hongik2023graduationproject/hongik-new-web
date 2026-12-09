import { test, expect } from '@playwright/test';

// 옛 공유 링크는 소개 페이지(/)로 들어온다. index.astro의 인라인 스크립트가 페이지를 그리기 전에
// 쿼리·프래그먼트를 그대로 붙여 /playground/로 넘긴다.

test.beforeEach(async ({ context }) => {
    await context.addInitScript(() => localStorage.setItem('onboarding-completed', 'true'));
});

test.describe('legacy share links on the intro page', () => {
    test('#code= 링크를 프래그먼트째 플레이그라운드로 넘긴다', async ({ page }) => {
        await page.goto('/#code=BYUw');
        await expect(page).toHaveURL(/\/playground\/#code=BYUw$/);
    });

    test('?code= 링크를 쿼리째 넘기고 코드가 편집기에 들어간다', async ({ page }) => {
        await page.goto(`/?code=${encodeURIComponent('출력("옛 링크")')}`);
        await expect(page).toHaveURL(/\/playground\/\?code=/);
        await expect(page.locator('.monaco-editor .view-lines').first()).toContainText('옛 링크', { timeout: 15_000 });
    });

    test('?share= 링크를 넘기고 더 이상 지원하지 않는다고 알린다', async ({ page }) => {
        await page.goto('/?share=tok');
        await expect(page).toHaveURL(/\/playground\/\?share=tok$/);
        await expect(page.getByText('서버 공유 링크(?share=)는 더 이상 지원되지 않습니다', { exact: false })).toBeVisible();
    });

    test('코드가 없는 소개 페이지는 그대로 둔다', async ({ page }) => {
        await page.goto('/?utm_source=x#encode=1');
        await expect(page).toHaveURL(/\/\?utm_source=x#encode=1$/);
    });
});
