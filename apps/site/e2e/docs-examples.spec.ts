import { test, expect, type Locator, type Page } from '@playwright/test';

// 문서 페이지의 실행 예제(InlinePlayground)와 "실행해보기" 링크(RunCode)를 실제 페이지에서 본다.
// 실행 전 WASM 산출물이 public/에 있어야 한다(WASM_DEST=apps/site/public ./scripts/sync-wasm.sh).

test.beforeEach(async ({ context }) => {
    await context.addInitScript(() => localStorage.setItem('onboarding-completed', 'true'));
});

function example(page: Page, index: number): Locator {
    return page.locator('.inline-playground').nth(index);
}

async function hydrated(box: Locator): Promise<Locator> {
    // client:visible 섬은 화면에 들어온 뒤 hydrate된다. 그 전의 클릭은 아무 일도 하지 않는다.
    await box.scrollIntoViewIfNeeded();
    await expect(box.locator('xpath=ancestor::astro-island[1]')).not.toHaveAttribute('ssr', { timeout: 15_000 });
    return box;
}

async function runAndReadOutput(box: Locator): Promise<{ label: string; text: string }> {
    await hydrated(box);
    await box.getByRole('button', { name: /^실행/ }).click();
    const output = box.locator('.playground-output');
    await expect(output).toBeVisible({ timeout: 15_000 });
    return {
        label: (await output.locator('.output-label').textContent()) ?? '',
        text: (await output.locator('.output-content').textContent()) ?? '',
    };
}

async function replaceCode(box: Locator, code: string): Promise<void> {
    await hydrated(box);
    await box.getByRole('button', { name: '편집' }).click();
    await box.locator('textarea').fill(code);
}

test.describe('문서 실행 예제', () => {
    test('예제를 실행하면 출력 상자에 결과가 나온다', async ({ page }) => {
        await page.goto('/docs/tutorials/advanced-exceptions/');
        const result = await runAndReadOutput(example(page, 1));
        expect(result.label).toBe('출력');
        expect(result.text).toContain('5');
        expect(result.text).toContain('나눗셈 오류');
    });

    test('같은 페이지의 예제는 앞 예제가 만든 변수를 보지 못한다', async ({ page }) => {
        await page.goto('/docs/tutorials/advanced-exceptions/');
        const first = example(page, 0);
        await replaceCode(first, '정수 앞예제값 = 1\n출력(앞예제값)');
        expect((await runAndReadOutput(first)).text).toContain('1');

        const second = example(page, 1);
        await replaceCode(second, '출력(앞예제값)');
        expect((await runAndReadOutput(second)).label).toBe('오류');
    });

    test('오래 걸리는 예제를 돌리는 동안에도 페이지가 반응한다', async ({ page }) => {
        // 재귀 피보나치 31은 반복 횟수 제한에 걸리지 않고 메인 스레드에서 약 3.5초 걸린다.
        await page.goto('/docs/tutorials/advanced-exceptions/');
        const slow = example(page, 0);
        await replaceCode(
            slow,
            '함수 피보(정수 n) -> 정수:\n    만약 n < 2 라면:\n        리턴 n\n    리턴 피보(n - 1) + 피보(n - 2)\n\n출력(피보(31))',
        );

        const other = await hydrated(example(page, 1));
        await slow.getByRole('button', { name: /^실행/ }).click();
        await other.getByRole('button', { name: '편집' }).click({ timeout: 1_500 });
        await expect(other.locator('textarea')).toBeVisible({ timeout: 1_500 });

        const output = slow.locator('.playground-output');
        await expect(output).toBeVisible({ timeout: 15_000 });
        await expect(output.locator('.output-content')).toHaveText('1346269');
    });

    test('5초를 넘는 예제는 시간 제한으로 끝나고 다음 예제는 바로 돈다', async ({ page }) => {
        // 인터프리터의 5초 제한은 반복문 안에서만 시간을 재서 재귀 피보나치 36은 약 42초 돈다.
        await page.goto('/docs/tutorials/advanced-exceptions/');
        const slow = example(page, 0);
        await replaceCode(
            slow,
            '함수 피보(정수 n) -> 정수:\n    만약 n < 2 라면:\n        리턴 n\n    리턴 피보(n - 1) + 피보(n - 2)\n\n출력(피보(36))',
        );
        const result = await runAndReadOutput(slow);
        expect(result.label).toBe('오류');
        expect(result.text).toBe('실행 시간이 5초를 넘어 중단했습니다.');

        const next = example(page, 1);
        expect((await runAndReadOutput(next)).text).toContain('나눗셈 오류');
    });

    test('출력이 없는 코드는 출력 없음으로 알린다', async ({ page }) => {
        await page.goto('/docs/tutorials/advanced-exceptions/');
        const box = example(page, 0);
        await replaceCode(box, '정수 x = 1');
        const result = await runAndReadOutput(box);
        expect(result.label).toBe('출력');
        expect(result.text).toBe('(실행 완료 - 출력 없음)');
    });
});

test.describe('실행해보기 링크', () => {
    test('링크를 따라가면 플레이그라운드 편집기에 예제 코드가 들어간다', async ({ page }) => {
        await page.goto('/docs/getting-started/first-program/');
        const link = page.getByRole('link', { name: '실행해보기' }).first();
        const href = await link.getAttribute('href');
        expect(href).toMatch(/^\/playground\/#code=/);
        await page.goto(href!);
        await expect(page.locator('.monaco-editor .view-lines').first()).toContainText('안녕하세요, hong-ik!', { timeout: 15_000 });
    });
});
