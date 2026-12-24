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

    test('다시 실행해도 실행 버튼을 누르라고 알리지 않는다', async ({ page }) => {
        await page.goto(`/playground/?code=${encodeURIComponent('출력("안녕")')}`);
        await page.locator('.monaco-editor .view-lines').first().waitFor({ timeout: 15_000 });
        const log = page.getByRole('log', { name: '콘솔 출력' });
        const run = page.locator('[data-onboarding="run-button"]');
        await run.click();
        await expect(log).toContainText('실행 시간', { timeout: 15_000 });

        const announced = await log.evaluateHandle((element) => {
            const texts: string[] = [];
            new MutationObserver((mutations) => {
                for (const { addedNodes } of mutations) addedNodes.forEach((node) => texts.push(node.textContent ?? ''));
            }).observe(element, { childList: true, subtree: true });
            return texts;
        });
        await run.click();
        await expect.poll(() => announced.evaluate((texts) => texts.join('\n'))).toContain('실행 시간');
        const texts = await announced.jsonValue();
        expect(texts.join('\n')).toContain('안녕');
        expect(texts.join('\n')).not.toContain('실행 버튼을 눌러');
    });

    test('출력이 없는 코드를 실행하면 끝났다고 알린다', async ({ page }) => {
        await page.goto(`/playground/?code=${encodeURIComponent('정수 가 = 1')}`);
        await page.locator('.monaco-editor .view-lines').first().waitFor({ timeout: 15_000 });
        await page.locator('[data-onboarding="run-button"]').click();
        await expect(page.getByRole('log', { name: '콘솔 출력' })).toHaveText('실행 완료 - 출력 없음', { timeout: 15_000 });
    });
});
