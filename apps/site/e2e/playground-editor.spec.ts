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

test.describe('playground 오류 줄 표시', () => {
    const BROKEN = '정수 나이 = 20\n출럭(나이)\n출력(1)';

    async function runBroken(page: Page): Promise<void> {
        await page.goto(`/playground/?code=${encodeURIComponent(BROKEN)}`);
        await page.locator('.monaco-editor .view-lines').first().waitFor({ timeout: 15_000 });
        await page.locator('[data-onboarding="run-button"]').click();
        await expect(page.getByRole('log')).toContainText('[에러] [줄 2]', { timeout: 15_000 });
        await expect.poll(() => markedLines(page)).toEqual(['출럭(나이)']);
        await page.locator('.monaco-editor .view-lines').first().click();
        await page.keyboard.press('Control+Home');
    }

    async function markedLines(page: Page): Promise<string[]> {
        return page.locator('.monaco-editor').first().evaluate((editor) => {
            const topOf = (element: Element) => Math.round(element.getBoundingClientRect().top);
            const marked = Array.from(editor.querySelectorAll('.error-line-highlight'), topOf);
            return Array.from(editor.querySelectorAll('.view-line'))
                .filter((line) => marked.includes(topOf(line)))
                .map((line) => (line.textContent ?? '').replaceAll('\u00a0', ' '));
        });
    }

    async function visitAnotherTab(page: Page): Promise<void> {
        await page.getByRole('button', { name: '새 탭 추가' }).click();
        await expect.poll(() => markedLines(page)).toEqual([]);
        await page.getByRole('tab').filter({ hasNotText: '탭 2' }).first().click();
        await expect(page.locator('.monaco-editor .view-lines').first()).toContainText('나이');
    }

    test('오류 줄을 고치면 표시가 사라지고 콘솔의 오류 문장은 남는다', async ({ page }) => {
        await runBroken(page);
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('Delete');
        await page.keyboard.type('력', { delay: 30 });
        await expect(page.locator('.monaco-editor .view-lines').first()).toContainText('출력(나이)');
        await expect(page.locator('.error-line-highlight')).toHaveCount(0);
        await expect(page.getByRole('log')).toContainText('[에러] [줄 2]');

        await visitAnotherTab(page);
        await expect(page.locator('.error-line-highlight')).toHaveCount(0);
    });

    test('전체를 지우고 새로 치면 표시가 사라진다', async ({ page }) => {
        await runBroken(page);
        await page.keyboard.press('Control+a');
        await page.keyboard.type('1', { delay: 30 });
        await page.keyboard.press('Enter');
        await page.keyboard.type('2', { delay: 30 });
        await expect(page.getByText('3자', { exact: true })).toBeVisible();
        await expect(page.locator('.error-line-highlight')).toHaveCount(0);
    });

    test('다른 줄을 고치면 표시가 오류 줄을 따라가고, 탭을 옮겼다 와도 그 줄에 있다', async ({ page }) => {
        await runBroken(page);
        await page.keyboard.press('End');
        await page.keyboard.press('Enter');
        await page.keyboard.type('정수 키 = 1', { delay: 30 });
        await expect(page.locator('.monaco-editor .view-lines').first()).toContainText('키');
        expect(await markedLines(page)).toEqual(['출럭(나이)']);

        await visitAnotherTab(page);
        await expect.poll(() => markedLines(page)).toEqual(['출럭(나이)']);
    });
});
