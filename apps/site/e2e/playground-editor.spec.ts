import { test, expect, type Page } from '@playwright/test';

test.describe('playground 휴대폰의 에디터', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    async function open(page: Page, code = '출력(1)'): Promise<void> {
        await page.goto(`/playground/?code=${encodeURIComponent(code)}`);
        await page.locator('.monaco-editor .view-lines').first().waitFor({ timeout: 15_000 });
    }

    test('줄 번호 여백이 화면 폭의 15%를 넘지 않는다', async ({ page }) => {
        await open(page);
        const margin = await page.locator('.monaco-editor .margin').first().boundingBox();
        expect(margin!.width).toBeLessThanOrEqual(390 * 0.15);
    });

    test('실행하고 돌아온 에디터의 스크롤 막대에 붉은 표시가 없다', async ({ page }) => {
        await open(page, '출력(1)\n출력(2)');
        await page.locator('[data-onboarding="run-button"]').click();
        await expect(page.getByText('실행 시간:')).toBeVisible({ timeout: 15_000 });
        await page.getByRole('tab', { name: '에디터' }).click();
        await page.locator('.monaco-editor .view-lines').first().waitFor({ timeout: 15_000 });
        await page.waitForTimeout(300);
        const redPixels = await page.locator('canvas.decorationsOverviewRuler').evaluate((canvas: HTMLCanvasElement) => {
            const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
            let count = 0;
            for (let i = 0; i < data.length; i += 4) if (data[i + 3]! > 0 && data[i]! > data[i + 1]! + 40) count += 1;
            return count;
        });
        expect(redPixels).toBe(0);
    });
});
