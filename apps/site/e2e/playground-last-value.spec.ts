import { test, expect, type Page } from '@playwright/test';

async function runCode(page: Page, code: string) {
    await page.goto(`/playground/?code=${encodeURIComponent(code)}`);
    await page.locator('.monaco-editor .view-lines').first().waitFor({ timeout: 15_000 });
    await page.locator('[data-onboarding="run-button"]').click();
    const log = page.getByRole('log', { name: '콘솔 출력' });
    await expect(log).toContainText(/실행 (시간|완료)/, { timeout: 15_000 });
    return log;
}

test.describe('playground 마지막 식의 값', () => {
    test('마지막 줄이 식이면 출력과 구별해 값을 보여 준다', async ({ page }) => {
        const log = await runCode(page, '배열 점수 = [3, 1, 2]\n출력("정렬")\n점수를 정렬');
        const value = log.locator('[data-last-value]');
        await expect(value).toHaveCount(1);
        await expect(value).toContainText('마지막 값');
        await expect(value).toContainText('[1, 2, 3]');
        await expect(value).not.toContainText('정렬');
    });

    for (const [name, code] of [
        ['출력으로 끝나면', '1 + 2\n출력("끝")'],
        ['선언으로 끝나면', '1 + 2\n정수 가 = 1'],
        ['맨 바깥의 리턴으로 끝나면', '리턴 3'],
    ] as const) {
        test(`${name} 값을 보여 주지 않는다`, async ({ page }) => {
            const log = await runCode(page, code);
            await expect(log.locator('[data-last-value]')).toHaveCount(0);
        });
    }
});
