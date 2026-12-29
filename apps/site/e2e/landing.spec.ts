import { test, expect } from '@playwright/test';
import { samples } from '../src/features/landing/samples';

test('첫 화면과 검색 결과가 조사로 부르는 언어라고 말한다', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.hero .lead')).toContainText('명단에 "홍길동"을 추가');
    await expect(page.locator('.hero .lead')).toContainText('함수를 조사로 부르는');
    for (const name of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
        await expect(page.locator(`meta[${name}]`)).toHaveAttribute('content', /함수를 조사로 부르는/);
    }
    await expect(page.locator('.phrases li').first()).toContainText('조사로 부르기');
});

test.describe('소개 페이지 실행 상자', () => {
    for (const sample of samples) {
        test(`${sample.label} 예제를 실행하면 미리 보여 준 결과와 같다`, async ({ page }) => {
            await page.goto('/');
            await page.getByRole('tab', { name: sample.label, exact: true }).click();
            const panel = page.getByRole('tabpanel');
            await expect(panel.locator('[data-output]')).toHaveText(sample.output);

            await panel.getByRole('button', { name: '실행' }).click();
            await expect(panel.getByRole('button', { name: '다시 실행' })).toBeVisible({ timeout: 15_000 });
            await expect(panel.locator('[data-output]')).toHaveText(sample.output);
            await expect(panel.locator('[data-output]')).toHaveAttribute('data-state', 'done');
        });
    }

    test('화살표 키로 탭을 옮긴다', async ({ page }) => {
        await page.goto('/');
        await page.getByRole('tab', { name: samples[0]!.label }).focus();
        await page.keyboard.press('ArrowLeft');
        await expect(page.getByRole('tab', { name: samples.at(-1)!.label })).toBeFocused();
        await expect(page.getByRole('tabpanel')).toContainText('시도');
    });

    test('실행하기 전에는 인터프리터를 내려받지 않는다', async ({ page }) => {
        const requested: string[] = [];
        page.on('request', (request) => requested.push(new URL(request.url()).pathname));
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        expect(requested.filter((path) => path.includes('hongik-w'))).toEqual([]);
    });

    test('실행 상자로 다가가면 인터프리터를 미리 받는다', async ({ page }) => {
        await page.goto('/');
        await page.waitForLoadState('networkidle');
        const binary = page.waitForResponse((response) => response.url().endsWith('/hongik-wasm.wasm'));
        await page.getByRole('tab', { name: samples[0]!.label }).hover();
        expect((await binary).ok()).toBe(true);
    });

    test('고쳐 보기는 예제 코드를 플레이그라운드로 가져간다', async ({ page }) => {
        await page.goto('/');
        await page.getByRole('link', { name: '고쳐 보기' }).click();
        await expect(page.locator('.monaco-editor .view-lines').first()).toContainText('장영실', { timeout: 15_000 });
    });

    test('휴대폰 너비에서 옆으로 넘치지 않는다', async ({ page }) => {
        await page.setViewportSize({ width: 360, height: 740 });
        await page.goto('/');
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    });

    test('휴대폰 너비에서 머리글 링크가 한 줄에 놓인다', async ({ page }) => {
        await page.setViewportSize({ width: 360, height: 740 });
        await page.goto('/');
        const links = page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link');
        const tops = await links.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().top));
        expect(new Set(tops).size).toBe(1);
    });
});
