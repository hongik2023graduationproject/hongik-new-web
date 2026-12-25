import { test, expect } from '@playwright/test';
import { samples } from '../src/features/landing/samples';

// 빌드된 정적 사이트(astro preview)에서 플레이그라운드가 뜨고 WASM으로 실행되는지 본다.
// 실행 전 WASM 산출물이 public/에 있어야 한다(WASM_DEST=apps/site/public ./scripts/sync-wasm.sh).

test.describe('playground smoke', () => {
    test('로드 시 핵심 UI가 렌더링된다', async ({ page }) => {
        await page.goto('/playground/');
        await expect(page.locator('[data-onboarding="run-button"]')).toBeVisible();
        await expect(page.getByText('콘솔', { exact: false }).first()).toBeVisible();
        await expect(page.locator('.monaco-editor').first()).toBeVisible({ timeout: 15_000 });
    });

    test('코드를 WASM으로 실행해 콘솔에 출력한다', async ({ page }) => {
        const code = '출력("안녕")';
        await page.goto(`/playground/?code=${encodeURIComponent(code)}`);
        await page.locator('.monaco-editor .view-lines').first().waitFor({ timeout: 15_000 });
        await page.locator('[data-onboarding="run-button"]').click();
        const finished = page.getByText('실행 시간:', { exact: false });
        await expect(finished).toBeVisible({ timeout: 15_000 });
        // 콘솔 출력은 <pre> 안에 찍힌다 (에디터의 '안녕'과 구분).
        await expect(page.locator('pre').filter({ hasText: '안녕' }).first()).toBeVisible();
    });

    test('처음 열린 코드는 소개 페이지의 인사 예제이고 그대로 실행된다', async ({ page }) => {
        const greeting = samples.find((sample) => sample.id === 'greeting')!;
        await page.goto('/playground/');
        await page.locator('.monaco-editor .view-lines').first().waitFor({ timeout: 15_000 });
        await page.locator('[data-onboarding="run-button"]').click();
        const output = page.getByRole('log', { name: '콘솔 출력' });
        await expect(output).toContainText('실행 시간:', { timeout: 15_000 });
        for (const line of greeting.output.split('\n')) await expect(output).toContainText(line);
    });

    test('실행 중에 중지하면 중단을 알리고 다시 실행할 수 있다', async ({ page }) => {
        // 재귀 피보나치 27은 약 0.7초 걸려 그사이에 중지를 누를 수 있고, 느린 CI에서도 5초 제한 안에 끝난다.
        const code = '함수 피보(정수 n) -> 정수:\n    만약 n < 2 라면:\n        리턴 n\n    리턴 피보(n - 1) + 피보(n - 2)\n\n출력(피보(27))';
        await page.goto(`/playground/?code=${encodeURIComponent(code)}`);
        await page.locator('.monaco-editor .view-lines').first().waitFor({ timeout: 15_000 });
        await page.locator('[data-onboarding="run-button"]').click();
        await page.getByRole('button', { name: /중지/ }).click();
        await expect(page.locator('pre').filter({ hasText: '[실행이 중단되었습니다]' }).first()).toBeVisible();

        await page.locator('[data-onboarding="run-button"]').click();
        await expect(page.locator('pre').filter({ hasText: '196418' }).first()).toBeVisible({ timeout: 15_000 });
    });

    test('다른 탭의 함수를 가져와 쓰고, 타입 경고를 보여 준다', async ({ page }) => {
        await page.addInitScript(() => {
            localStorage.setItem('hongik-playground-tabs', JSON.stringify([
                { id: 'a', name: '메인', code: '가져오기 "수학.hik"\n출력(제곱(12))\n정수? 빈값 = 없음\n만약 false 라면:\n    출력(빈값 + 1)' },
                { id: 'b', name: '수학', code: '함수 제곱(정수 x) -> 정수:\n    리턴 x * x' },
            ]));
            localStorage.setItem('hongik-playground-active-tab', 'a');
        });
        await page.goto('/playground/');
        await page.locator('.monaco-editor .view-lines').first().waitFor({ timeout: 15_000 });
        await page.locator('[data-onboarding="run-button"]').click();
        const output = page.locator('pre').filter({ hasText: '144' });
        await expect(output).toBeVisible({ timeout: 15_000 });
        await expect(output).toContainText('[경고] [줄 5]');
    });

    test('입력할 값을 한 줄씩 읽는다', async ({ page }) => {
        const code = '문자 이름 = 입력("이름: ")\n출력(이름 + "님, 안녕하세요")';
        await page.goto(`/playground/?code=${encodeURIComponent(code)}`);
        await page.getByLabel('입력할 값').fill('세종');
        await page.locator('[data-onboarding="run-button"]').click();
        await expect(page.locator('pre').filter({ hasText: '세종님, 안녕하세요' })).toContainText('이름: 세종', { timeout: 15_000 });
    });

    test('입력할 값을 비우고 실행하면 결과 끝에서 적을 자리를 알려 준다', async ({ page }) => {
        const notice = '입력할 값이 비어 있습니다. 아래 칸에 한 줄씩 적고 다시 실행하세요.';
        const code = '정수 나이 = 정수변환(입력("나이? "))\n출력(나이 + 1)';
        await page.goto(`/playground/?code=${encodeURIComponent(code)}`);
        await page.locator('.monaco-editor .view-lines').first().click();
        await page.keyboard.press('Control+Enter');
        const lines = page.getByRole('log').locator('pre > span');
        await expect(lines.last()).toContainText(notice, { timeout: 15_000 });
        await expect(page.getByRole('log')).toContainText('[에러]');
        await expect(page.getByLabel('입력할 값')).not.toBeFocused();

        await page.getByLabel('입력할 값').click();
        await page.keyboard.type('20', { delay: 30 });
        await page.locator('[data-onboarding="run-button"]').click();
        await expect(page.getByRole('log')).toContainText('21', { timeout: 15_000 });
        await expect(page.getByRole('log')).not.toContainText(notice);
    });

    test('조사로 부른 입력도 값을 적을 칸을 보여 준다', async ({ page }) => {
        await page.goto('/playground/?code=1');
        await page.locator('.monaco-editor .view-lines').first().click();
        await page.keyboard.press('ControlOrMeta+A');
        await page.keyboard.type('문자 이름 = "이름? "을 입력', { delay: 30 });
        await page.keyboard.press('Enter');
        await page.keyboard.type('"{이름}님"을 출력', { delay: 30 });
        await page.keyboard.press('Control+Enter');
        await expect(page.getByRole('log')).toContainText('입력할 값이 비어 있습니다', { timeout: 15_000 });

        await page.getByLabel('입력할 값').click();
        await page.keyboard.type('세종', { delay: 30 });
        await page.keyboard.press('Control+Enter');
        await expect(page.getByRole('log')).toContainText('세종님', { timeout: 15_000 });
        await expect(page.getByRole('log')).not.toContainText('입력할 값이 비어 있습니다');
    });

    test('외부 호스트(CDN)로 요청하지 않는다', async ({ page, baseURL }) => {
        const origin = new URL(baseURL!).origin;
        const external: string[] = [];
        page.on('request', (r) => {
            const url = r.url();
            if (/^https?:/.test(url) && !url.startsWith(origin)) external.push(url);
        });
        await page.goto('/playground/');
        await page.locator('.monaco-editor .view-lines').first().waitFor({ timeout: 15_000 });
        await page.waitForLoadState('networkidle');
        expect(external).toEqual([]);
    });
});
