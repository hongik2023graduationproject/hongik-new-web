import { test, expect } from '@playwright/test';

test.describe('playground 화면 낭독기', () => {
    test('실행 결과가 라이브 영역에 들어가고 줄 번호는 읽지 않는다', async ({ page }) => {
        await page.goto(`/playground/?code=${encodeURIComponent('출력("안녕")\n출력("세종")')}`);
        await page.locator('.monaco-editor .view-lines').first().waitFor({ timeout: 15_000 });
        const log = page.getByRole('log', { name: '콘솔 출력' });
        await expect(log).toBeVisible();
        await page.locator('[data-onboarding="run-button"]').click();
        await expect(log).toContainText('안녕', { timeout: 15_000 });
        await expect(log).toContainText('실행 시간');
        await expect(log).toMatchAriaSnapshot(`
            - log "콘솔 출력":
              - text: /^안녕 세종 실행 시간/
        `);
    });
});
