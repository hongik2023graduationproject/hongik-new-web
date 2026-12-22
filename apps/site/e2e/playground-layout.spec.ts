import { test, expect, type Page } from '@playwright/test';
import lzString from 'lz-string';

async function editorPaneWidth(page: Page): Promise<string> {
    return page.locator('[role="separator"]').evaluate((separator) => (separator.previousElementSibling as HTMLElement).style.width);
}

test.describe('playground layout and loading', () => {
    test('저장된 패널 비율을 복원하고 구분선을 두 번 누르면 50%로 되돌린다', async ({ page }) => {
        await page.addInitScript(() => localStorage.setItem('playground-panel-ratio', '30'));
        await page.goto('/playground/');
        await page.locator('.monaco-editor').first().waitFor({ timeout: 15_000 });
        expect(await editorPaneWidth(page)).toBe('30%');
        await page.locator('[role="separator"]').dblclick();
        expect(await editorPaneWidth(page)).toBe('50%');
        expect(await page.evaluate(() => localStorage.getItem('playground-panel-ratio'))).toBe('50');
    });

    test('구분선을 끌면 비율이 바뀌고 20~80% 안에서 저장된다', async ({ page }) => {
        await page.goto('/playground/');
        await page.locator('.monaco-editor').first().waitFor({ timeout: 15_000 });
        const container = await page.locator('[role="separator"]').evaluate((separator) => {
            const rect = separator.parentElement!.getBoundingClientRect();
            return { left: rect.left, width: rect.width, y: rect.top + rect.height / 2 };
        });
        const separatorBox = (await page.locator('[role="separator"]').boundingBox())!;
        await page.mouse.move(separatorBox.x + 1, container.y);
        await page.mouse.down();
        await page.mouse.move(container.left + container.width * 0.05, container.y, { steps: 5 });
        await page.mouse.up();
        await expect.poll(() => editorPaneWidth(page)).toBe('20%');
        expect(await page.evaluate(() => localStorage.getItem('playground-panel-ratio'))).toBe('20');
    });

    test('범위를 벗어난 저장값은 무시하고 50%로 연다', async ({ page }) => {
        await page.addInitScript(() => localStorage.setItem('playground-panel-ratio', '95'));
        await page.goto('/playground/');
        await page.locator('.monaco-editor').first().waitFor({ timeout: 15_000 });
        expect(await editorPaneWidth(page)).toBe('50%');
    });

    test('열린 페이지에 #code= 링크를 붙이면 새로고침 없이 코드를 불러온다', async ({ page }) => {
        await page.goto('/playground/');
        await page.locator('.monaco-editor .view-lines').first().waitFor({ timeout: 15_000 });
        const encoded = lzString.compressToEncodedURIComponent('출력("해시")');
        await page.evaluate((code) => {
            location.hash = `code=${code}`;
        }, encoded);
        await expect(page.locator('.monaco-editor .view-lines').first()).toContainText('해시');
    });

    test('휴대폰에서 실행하면 콘솔로 넘어가 결과를 보여 준다', async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto(`/playground/?code=${encodeURIComponent('출력("휴대폰")')}`);
        await page.locator('.monaco-editor .view-lines').first().waitFor({ timeout: 15_000 });
        await expect(page.locator('[data-onboarding="editor"]')).toHaveCount(1);
        await page.locator('[data-onboarding="run-button"]').click();
        await expect(page.getByRole('tab', { name: '콘솔' })).toHaveAttribute('aria-selected', 'true');
        await expect(page.locator('pre').filter({ hasText: '휴대폰' })).toBeVisible({ timeout: 15_000 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    });

    test('구분선에서 화살표 키로 비율을 바꾼다', async ({ page }) => {
        await page.goto('/playground/');
        await page.locator('.monaco-editor').first().waitFor({ timeout: 15_000 });
        await page.locator('[role="separator"]').focus();
        await page.keyboard.press('ArrowLeft');
        await page.keyboard.press('ArrowLeft');
        await expect(page.locator('[role="separator"]')).toHaveAttribute('aria-valuenow', '40');
        expect(await editorPaneWidth(page)).toBe('40%');
    });
});
