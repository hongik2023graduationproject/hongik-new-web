import { test, expect, devices, type Locator } from '@playwright/test';

const { viewport, hasTouch, isMobile } = devices['iPhone 15'];
test.use({ viewport, hasTouch, isMobile });

// iPhone은 글자가 16px보다 작은 입력 칸을 누르면 화면을 확대하고 되돌리지 않는다.
async function expectNoZoom(field: Locator): Promise<void> {
    await expect(field).toBeAttached({ timeout: 15_000 });
    expect(await field.evaluate((element) => parseFloat(getComputedStyle(element).fontSize))).toBeGreaterThanOrEqual(16);
}

test.describe('터치 화면의 입력 칸', () => {
    test('플레이그라운드의 칸을 눌러도 화면이 확대되지 않는다', async ({ page }) => {
        await page.goto(`/playground/?code=${encodeURIComponent('입력()을 출력')}`);
        await expectNoZoom(page.locator('.monaco-editor textarea'));

        await page.getByRole('tab', { name: '메인' }).dblclick();
        await expectNoZoom(page.getByLabel('탭 이름'));
        await page.keyboard.press('Escape');

        await page.getByRole('button', { name: /^실행/ }).click();
        await expectNoZoom(page.getByLabel('입력할 값'));
        await page.getByTitle('출력 검색').click();
        await expectNoZoom(page.getByPlaceholder('검색...'));
    });

    test('문서 실행 상자의 편집 칸을 눌러도 화면이 확대되지 않는다', async ({ page }) => {
        await page.goto('/docs/tutorials/basics-conditionals/');
        await page.locator('.edit-btn').first().click();
        await expectNoZoom(page.locator('.code-editor textarea'));
    });
});
