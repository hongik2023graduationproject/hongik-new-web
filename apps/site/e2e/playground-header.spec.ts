import { test, expect, type Page } from '@playwright/test';

async function openWith(page: Page, code: string): Promise<void> {
    await page.goto(`/playground/?code=${encodeURIComponent(code)}`);
    await page.locator('.monaco-editor .view-lines').first().waitFor({ timeout: 15_000 });
}

test.describe('playground header', () => {
    test('Ctrl+Enter로 코드를 실행한다', async ({ page }) => {
        await openWith(page, '출력("단축키")');
        await page.locator('header').click();
        await page.keyboard.press('Control+Enter');
        await expect(page.locator('pre').filter({ hasText: '단축키' }).first()).toBeVisible({ timeout: 15_000 });
    });

    test('Ctrl+Shift+F로 코드를 정리한다', async ({ page }) => {
        await openWith(page, '함수 가():\n리턴 1');
        await page.locator('header').click();
        await page.keyboard.press('Control+Shift+F');
        // Monaco는 공백을 줄바꿈 없는 공백(U+00A0)으로 그린다.
        await expect(page.locator('.monaco-editor .view-line').nth(1)).toHaveText(/^\s{4}리턴\s1$/);
    });

    test('? 키로 단축키 도움말을 열고 닫는다', async ({ page }) => {
        await openWith(page, '출력(1)');
        await page.locator('header').click();
        await page.keyboard.press('?');
        await expect(page.getByRole('dialog', { name: '키보드 단축키' })).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(page.getByRole('dialog', { name: '키보드 단축키' })).toBeHidden();
    });

    test('도움말에서 튜토리얼을 다시 연다', async ({ page }) => {
        await openWith(page, '출력(1)');
        await page.getByRole('button', { name: '단축키 도움말' }).click();
        await page.getByText('튜토리얼 다시 보기').click();
        await expect(page.getByRole('dialog', { name: '키보드 단축키' })).toBeHidden();
        await expect(page.getByRole('dialog', { name: '온보딩 튜토리얼' })).toBeVisible();
    });

    test('공유 버튼은 #code= 링크를 복사하고 알린다', async ({ page, context }) => {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await openWith(page, '출력("공유")');
        await page.getByRole('button', { name: '공유', exact: true }).click();
        await expect(page.getByRole('status').filter({ hasText: '복사됨!' })).toBeVisible();
        const copied = await page.evaluate(() => navigator.clipboard.readText());
        expect(copied).toMatch(/\/playground\/#code=/);
    });

    test('출력 검색을 열면 검색칸으로, 다시 실행할 때는 에디터에 초점이 남는다', async ({ page }) => {
        await openWith(page, '출력("가나")');
        await page.locator('[data-onboarding="run-button"]').click();
        await page.getByTitle('출력 검색').click();
        await expect(page.getByPlaceholder('검색...')).toBeFocused();

        await page.locator('.monaco-editor .view-lines').first().click();
        await page.keyboard.press('Control+Enter');
        await expect(page.getByText('실행 시간:', { exact: false })).toBeVisible({ timeout: 15_000 });
        await expect(page.getByPlaceholder('검색...')).toBeVisible();
        await expect(page.getByPlaceholder('검색...')).not.toBeFocused();
    });
});
