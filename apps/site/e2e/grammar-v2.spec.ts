import { expect, test } from '@playwright/test';
import { examples } from '../src/features/playground/data/examples';

const score = examples.find(example => example.id === 'score-check')!.code;

for (const [value, expected] of [
    ['85', '유효한 점수입니다'],
    ['101', '0 이상 100 이하로 입력하세요'],
    ['"85"', '정수로 입력하세요'],
]) {
    test(`점수 검사 예제에서 ${value}의 타입과 범위를 구분한다`, async ({ page }) => {
        if (value === '85') {
            await page.goto('/playground/');
            await page.getByRole('combobox', { name: '예제 선택' }).click();
            await page.getByRole('option', { name: '점수 검사하기' }).click();
        } else {
            await page.goto('/playground/?code=' + encodeURIComponent(score.replace('85', value)));
        }
        await expect(page.locator('.monaco-editor .view-lines').first()).toContainText('점수', { timeout: 15_000 });
        await page.locator('[data-onboarding="run-button"]').click();
        await expect(page.getByRole('log', { name: '콘솔 출력' })).toContainText(expected, { timeout: 15_000 });
    });
}

test('연쇄 비교 오류에서 고쳐 쓰는 방법을 알려 준다', async ({ page }) => {
    await page.goto('/playground/?code=' + encodeURIComponent('출력(0 <= 85 <= 100)'));
    await page.locator('.monaco-editor .view-lines').first().waitFor({ timeout: 15_000 });
    await page.locator('[data-onboarding="run-button"]').click();
    await expect(page.getByRole('log')).toContainText('비교를 연달아', { timeout: 15_000 });
    await expect(page.getByRole('log')).toContainText('그리고');
});
