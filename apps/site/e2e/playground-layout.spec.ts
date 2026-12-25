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

test.describe('playground 휴대폰', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    async function open(page: Page, code = '출력(1)'): Promise<void> {
        await page.goto(`/playground/?code=${encodeURIComponent(code)}`);
        await page.locator('.monaco-editor .view-lines').first().waitFor({ timeout: 15_000 });
    }

    test('메뉴 하나에 코드 정리, 단축키 도움말, 다크 모드, 문서가 있다', async ({ page }) => {
        await open(page);
        const menuButton = page.getByRole('button', { name: '메뉴' });
        for (const name of ['코드 정리', '단축키 도움말', '다크 모드']) await expect(page.getByRole('button', { name })).toBeHidden();

        await menuButton.click();
        for (const name of ['코드 정리', '단축키 도움말', '다크 모드']) await expect(page.getByRole('button', { name })).toBeVisible();
        await expect(page.getByRole('link', { name: '문서' })).toHaveAttribute('href', '/docs/');

        await page.keyboard.press('Escape');
        await expect(page.getByRole('link', { name: '문서' })).toBeHidden();
        await expect(menuButton).toBeFocused();
    });

    test('메뉴에서 고른 일을 하고 메뉴를 닫는다', async ({ page }) => {
        await open(page, '함수 가():\n리턴 1');
        const menuButton = page.getByRole('button', { name: '메뉴' });
        await menuButton.click();
        await page.getByRole('button', { name: '코드 정리' }).click();
        await expect(page.locator('.monaco-editor .view-line').nth(1)).toHaveText(/^\s{4}리턴\s1$/);
        await expect(page.getByRole('button', { name: '코드 정리' })).toBeHidden();

        await menuButton.click();
        await page.getByRole('button', { name: '다크 모드' }).click();
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

        await menuButton.click();
        await page.getByRole('button', { name: '단축키 도움말' }).click();
        await expect(page.getByRole('dialog', { name: '키보드 단축키' })).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(menuButton).toBeFocused();
    });

    test('예제 선택이 잘리지 않고 화면이 옆으로 넘치지 않는다', async ({ page }) => {
        await open(page);
        for (const width of [360, 390, 767]) {
            await page.setViewportSize({ width, height: 844 });
            const label = page.getByRole('combobox', { name: '예제 선택' }).locator('span').first();
            expect(await label.evaluate((span) => [span.scrollWidth - span.clientWidth, span.scrollHeight - span.clientHeight])).toEqual([0, 0]);
            expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
        }
    });

    test('콘솔을 보고 있어도 튜토리얼의 모든 단계가 대상을 가리킨다', async ({ page }) => {
        await open(page);
        await page.getByRole('tab', { name: '콘솔' }).click();
        await page.getByRole('button', { name: '메뉴' }).click();
        await page.getByRole('button', { name: '단축키 도움말' }).click();
        await page.getByRole('button', { name: '튜토리얼 다시 보기' }).click();
        const card = page.getByRole('dialog', { name: '온보딩 튜토리얼' });
        for (const title of ['에디터와 콘솔', '실행 버튼', '예제 선택', '공유', '메뉴']) {
            await expect(card.getByRole('heading', { name: title })).toBeInViewport({ ratio: 1 });
            await card.getByRole('button', { name: /다음|완료/ }).click();
        }
        await expect(card).toHaveCount(0);
    });

    test('초점이 메뉴 밖으로 나가면 메뉴를 닫는다', async ({ page }) => {
        await open(page);
        const menuButton = page.getByRole('button', { name: '메뉴' });
        const docsLink = page.getByRole('link', { name: '문서' });

        await menuButton.click();
        await page.keyboard.press('?');
        await expect(page.getByRole('dialog', { name: '키보드 단축키' })).toBeVisible();
        await expect(page.locator('#header-menu')).toBeHidden();
        await page.keyboard.press('Escape');
        await expect(menuButton).toBeFocused();

        await menuButton.click();
        await docsLink.focus();
        await expect(docsLink).toBeVisible();
        await page.keyboard.press('Tab');
        await expect(docsLink).toBeHidden();
    });

    test('튜토리얼 중에 화면을 돌려도 대상을 가리킨다', async ({ page }) => {
        await open(page);
        await page.getByRole('button', { name: '메뉴' }).click();
        await page.getByRole('button', { name: '단축키 도움말' }).click();
        await page.getByRole('button', { name: '튜토리얼 다시 보기' }).click();
        await page.getByRole('dialog', { name: '온보딩 튜토리얼' }).getByRole('button', { name: '다음' }).click();
        const distance = () =>
            page.evaluate(() => {
                const button = document.querySelector('[data-onboarding="run-button"]')!.getBoundingClientRect();
                const hole = document.querySelector('#onboarding-mask rect[fill="black"]')!;
                const holeCenter = Number(hole.getAttribute('x')) + Number(hole.getAttribute('width')) / 2;
                return Math.abs(button.left + button.width / 2 - holeCenter);
            });
        await expect.poll(distance).toBeLessThanOrEqual(1);
        for (const viewport of [{ width: 844, height: 390 }, { width: 390, height: 844 }]) {
            await page.setViewportSize(viewport);
            await expect.poll(distance).toBeLessThanOrEqual(1);
        }
    });

    test('띄어쓰기 없는 긴 값도 콘솔 폭에서 줄을 바꾼다', async ({ page }) => {
        await open(page, `"${'a'.repeat(300)}"`);
        await page.locator('[data-onboarding="run-button"]').click();
        const log = page.getByRole('log', { name: '콘솔 출력' });
        await expect(log).toContainText('실행 시간:', { timeout: 15_000 });
        expect(await log.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
    });
});
