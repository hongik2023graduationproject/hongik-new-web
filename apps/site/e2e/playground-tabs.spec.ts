import { test, expect, type Page } from '@playwright/test';

const editor = (page: Page) => page.locator('.monaco-editor .view-lines').first();
const share = (code: string) => `/playground/?code=${encodeURIComponent(code)}`;

async function openWithTabs(page: Page, first: string, second: string): Promise<void> {
    await page.goto('/playground/');
    await page.evaluate(([a, b]) => {
        localStorage.setItem('hongik-playground-tabs', JSON.stringify([{ id: 'a', name: '가', code: a }, { id: 'b', name: '나', code: b }]));
        localStorage.setItem('hongik-playground-active-tab', 'a');
    }, [first, second]);
    await page.reload();
    await editor(page).waitFor({ timeout: 15_000 });
}

test.describe('playground tabs', () => {
    test('공유 링크는 쓰던 탭을 덮어쓰지 않고, 고친 뒤 새로고침해도 고친 내용이 남는다', async ({ page }) => {
        await openWithTabs(page, '출력("쓰던 코드")', '출력(2)');
        await page.goto(share('출력("받은 코드")'));
        await expect(editor(page)).toContainText('받은 코드', { timeout: 15_000 });
        await editor(page).click();
        await page.keyboard.press('ControlOrMeta+End');
        await page.keyboard.type(' // more');
        await page.waitForTimeout(500);
        await page.reload();
        await expect(editor(page)).toContainText('more', { timeout: 15_000 });
        await page.getByRole('tab', { name: '가', exact: true }).click();
        await expect(editor(page)).toContainText('쓰던 코드');
    });

    test('되돌리기가 다른 탭의 코드를 불러오지 않는다', async ({ page }) => {
        await openWithTabs(page, '출력("첫째")', '출력("둘째")');
        await page.getByRole('tab', { name: '나', exact: true }).click();
        await expect(editor(page)).toContainText('둘째');
        await editor(page).click();
        await page.keyboard.press('ControlOrMeta+z');
        await page.waitForTimeout(200);
        await expect(editor(page)).toContainText('둘째');
    });

    test('오류 줄은 실행한 탭에만 표시한다', async ({ page }) => {
        await openWithTabs(page, '출력(1)\n출력(1 / 0)', '출력(2)\n출력(3)');
        await page.locator('[data-onboarding="run-button"]').click();
        await expect(page.locator('.error-line-highlight')).toHaveCount(1, { timeout: 15_000 });
        await page.getByRole('tab', { name: '나', exact: true }).click();
        await expect(editor(page)).toContainText('출력(2)');
        await expect(page.locator('.error-line-highlight')).toHaveCount(0);
        await page.getByRole('tab', { name: '가', exact: true }).click();
        await expect(page.locator('.error-line-highlight')).toHaveCount(1);
    });

    test('휴대폰에서 에디터로 돌아오면 오류 줄이 표시된다', async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto(share('출력(1)\n출력(1 / 0)'));
        await editor(page).waitFor({ timeout: 15_000 });
        await page.locator('[data-onboarding="run-button"]').click();
        await expect(page.locator('pre').filter({ hasText: '0으로 나눌 수 없습니다' })).toBeVisible({ timeout: 15_000 });
        await page.getByRole('tab', { name: '에디터' }).click();
        await expect(page.locator('.error-line-highlight')).toHaveCount(1, { timeout: 15_000 });
    });

    test('F2로 탭 이름을 바꾸고 초점이 탭에 남는다', async ({ page }) => {
        await openWithTabs(page, '1', '2');
        await page.getByRole('tab', { name: '가', exact: true }).focus();
        await page.keyboard.press('F2');
        await page.getByLabel('탭 이름').fill('수학');
        await page.keyboard.press('Enter');
        await expect(page.getByRole('tab', { name: '수학' })).toBeFocused();
    });
});

test.describe('playground Windows의 줄바꿈', () => {
    test.use({
        userAgent:
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
    });

    const savedCodes = (page: Page) =>
        page.evaluate(() =>
            (JSON.parse(localStorage.getItem('hongik-playground-tabs') ?? '[]') as { code: string }[]).map(({ code }) => code),
        );

    test('줄바꿈을 한 글자로 저장하고, 전에 저장한 탭도 고친다', async ({ page }) => {
        await openWithTabs(page, '출력(1)\r\n출력(2)', '출력(3)');
        await expect.poll(() => savedCodes(page)).toEqual(['출력(1)\n출력(2)', '출력(3)']);

        await page.getByRole('tab', { name: '나', exact: true }).click();
        await expect(editor(page)).toContainText('출력(3)');
        await editor(page).click();
        await page.keyboard.press('Control+End');
        await page.keyboard.press('Enter');
        await page.keyboard.type('4', { delay: 30 });
        await expect.poll(() => savedCodes(page)).toEqual(['출력(1)\n출력(2)', '출력(3)\n4']);

        await page.getByRole('button', { name: '새 탭 추가' }).click();
        await expect(editor(page)).toHaveText('');
        await editor(page).click();
        await page.keyboard.type('5', { delay: 30 });
        await page.keyboard.press('Enter');
        await page.keyboard.type('6', { delay: 30 });
        await expect.poll(async () => (await savedCodes(page))[2]).toBe('5\n6');
    });
});
