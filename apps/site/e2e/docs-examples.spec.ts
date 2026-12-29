import { test, expect, type Locator, type Page } from '@playwright/test';
import { readSharedCode } from '../src/lib/share-link';

// 문서 페이지의 실행 예제(InlinePlayground)와 "실행해보기" 링크(RunCode)를 실제 페이지에서 본다.
// 실행 전 WASM 산출물이 public/에 있어야 한다(WASM_DEST=apps/site/public ./scripts/sync-wasm.sh).

function example(page: Page, index: number): Locator {
    return page.locator('.inline-playground').nth(index);
}

async function hydrated(box: Locator): Promise<Locator> {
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

    test('5초 넘게 도는 예제도 페이지를 멈추지 않고, 시간 제한으로 끝난 뒤 다음 예제가 바로 돈다', async ({ page }) => {
        // 재귀 피보나치 36은 40초 넘게 걸려 인터프리터의 5초 제한에 걸린다.
        await page.goto('/docs/tutorials/advanced-exceptions/');
        const slow = example(page, 0);
        await replaceCode(
            slow,
            '함수 피보(정수 n) -> 정수:\n    만약 n < 2 라면:\n        리턴 n\n    리턴 피보(n - 1) + 피보(n - 2)\n\n출력(피보(36))',
        );

        const next = await hydrated(example(page, 1));
        await slow.getByRole('button', { name: /^실행/ }).click();
        await next.getByRole('button', { name: '편집' }).click({ timeout: 1_500 });
        await expect(next.locator('textarea')).toBeVisible({ timeout: 1_500 });

        const output = slow.locator('.playground-output');
        await expect(output).toBeVisible({ timeout: 15_000 });
        await expect(output.locator('.output-label')).toHaveText('오류');
        await expect(output.locator('.output-content')).toContainText('실행 시간 제한을 초과했습니다.');

        await next.getByRole('button', { name: '복원' }).click();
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

    test('실행 전부터 있던 라이브 영역에 결과와 오류가 들어간다', async ({ page }) => {
        await page.goto('/docs/tutorials/advanced-exceptions/');
        const box = await hydrated(example(page, 0));
        const live = box.locator('> [aria-live="polite"]');
        await expect(live).toHaveCount(1);
        await expect(live).toBeEmpty();
        await replaceCode(box, '출력("안녕")');
        await box.getByRole('button', { name: /^실행/ }).click();
        await expect(live).toContainText('안녕', { timeout: 15_000 });

        await box.getByRole('textbox', { name: '코드 편집' }).fill('출력(1 / 0)');
        await box.getByRole('button', { name: /^실행/ }).click();
        await expect(live).toContainText('오류', { timeout: 15_000 });
        await expect(live).toContainText('0으로 나눌 수 없습니다');
    });
});

test.describe('문서 실행 예제의 준비', () => {
    async function holdScript(page: Page): Promise<() => void> {
        let release = () => {};
        const released = new Promise<void>((resolve) => (release = resolve));
        await page.route('**/_astro/InlinePlayground*.js', async (route) => {
            await released;
            await route.continue();
        });
        return release;
    }

    test('준비되기 전에 누른 실행은 준비 중이라고 알리고, 준비되면 돈다', async ({ page }) => {
        const release = await holdScript(page);
        await page.goto('/docs/tutorials/basics-conditionals/');
        const box = example(page, 0);
        const run = box.locator('.run-btn');
        await run.click();
        await run.click();
        await expect(run).toHaveAccessibleName('실행 준비 중...');
        release();
        await expect(box.locator('.output-label')).toHaveText('출력', { timeout: 15_000 });
        await expect(run).toHaveAccessibleName('실행');
    });

    test('준비되기 전에 누른 편집은 준비되면 편집 칸을 연다', async ({ page }) => {
        const release = await holdScript(page);
        await page.goto('/docs/tutorials/basics-conditionals/');
        const box = example(page, 0);
        await box.locator('.edit-btn').click();
        await expect(box.locator('.edit-btn')).toHaveAccessibleName('편집 준비 중...');
        await expect(example(page, 1).locator('.edit-btn')).toHaveAccessibleName('편집');
        release();
        await expect(box.locator('textarea')).toBeFocused();
        await expect(example(page, 1).locator('textarea')).toHaveCount(0);
    });

    test('화면 밖의 상자도 미리 준비하고, 인터프리터는 실행할 때 받는다', async ({ page }) => {
        const requested: string[] = [];
        page.on('request', (request) => requested.push(new URL(request.url()).pathname));
        await page.goto('/docs/tutorials/basics-conditionals/');
        const box = example(page, 1);
        await expect(box.locator('xpath=ancestor::astro-island[1]')).not.toHaveAttribute('ssr');
        await expect(box).not.toBeInViewport();
        await page.waitForLoadState('networkidle');
        expect(requested.filter((path) => path.startsWith('/hongik-w'))).toEqual([]);
        await runAndReadOutput(box);
        expect(requested).toContain('/hongik-wasm.js');
    });
});

test.describe('문서 실행 예제의 키', () => {
    async function openEmpty(page: Page): Promise<{ box: Locator; code: Locator }> {
        await page.goto('/docs/tutorials/basics-conditionals/');
        const box = await hydrated(example(page, 0));
        await box.getByRole('button', { name: '편집' }).click();
        const code = box.locator('textarea');
        await expect(code).toBeFocused();
        await page.keyboard.press('ControlOrMeta+A');
        await page.keyboard.press('Delete');
        return { box, code };
    }

    const type = (page: Page, text: string) => page.keyboard.type(text, { delay: 30 });

    test('콜론 뒤에서 네 칸 들여쓰고, 다음 줄은 앞줄을 따르고, Ctrl+Enter로 실행한다', async ({ page }) => {
        const { box, code } = await openEmpty(page);
        await type(page, '만약 참 라면: // 늘');
        await page.keyboard.press('Enter');
        await type(page, '출력(1)');
        await page.keyboard.press('Enter');
        await type(page, '출력(2)');
        await expect(code).toHaveValue('만약 참 라면: // 늘\n    출력(1)\n    출력(2)');
        await page.keyboard.press('Control+Enter');
        await expect(box.locator('.output-content')).toHaveText(/^1\n2\s*$/, { timeout: 15_000 });
        await expect(code).toBeFocused();
        await expect(code).toHaveValue('만약 참 라면: // 늘\n    출력(1)\n    출력(2)');
    });

    test('Tab은 빈칸 네 개를 넣고, 이어 빈칸을 쳐도 쓴 코드가 남는다', async ({ page }) => {
        const { code } = await openEmpty(page);
        await type(page, '정수 x = 1');
        await page.keyboard.press('Enter');
        await page.keyboard.press('Tab');
        await page.keyboard.press('Space');
        await expect(code).toBeFocused();
        await expect(code).toHaveValue('정수 x = 1\n     ');
    });

    test('여러 줄을 고르고 Tab을 누르면 지우지 않고 들여쓴다', async ({ page }) => {
        const { code } = await openEmpty(page);
        await type(page, '출력(1)');
        await page.keyboard.press('Enter');
        await type(page, '출력(2)');
        await page.keyboard.press('ControlOrMeta+A');
        await page.keyboard.press('Tab');
        await expect(code).toHaveValue('    출력(1)\n    출력(2)');
        await page.keyboard.press('Tab');
        await expect(code).toHaveValue('        출력(1)\n        출력(2)');
        await page.keyboard.press('ControlOrMeta+Z');
        await expect(code).toHaveValue('    출력(1)\n    출력(2)');
    });

    test('한 줄 안에서 글을 고르고 Tab을 눌러도 지우지 않고 그 줄을 들여쓴다', async ({ page }) => {
        const { code } = await openEmpty(page);
        await type(page, '출력(12)');
        await page.keyboard.press('ArrowLeft');
        await page.keyboard.press('Shift+ArrowLeft');
        await page.keyboard.press('Shift+ArrowLeft');
        await page.keyboard.press('Tab');
        await expect(code).toHaveValue('    출력(12)');
        await page.keyboard.press('ControlOrMeta+A');
        await page.keyboard.press('Tab');
        await expect(code).toHaveValue('        출력(12)');
        await page.keyboard.press('ControlOrMeta+Z');
        await expect(code).toHaveValue('    출력(12)');
    });

    test('아니면과 실패는 콜론을 치면 짝이 되는 줄에 맞추고, 되돌리기로 푼다', async ({ page }) => {
        const { code } = await openEmpty(page);
        await type(page, '만약 참 라면:\n출력(1)\n아니면:');
        await expect(code).toHaveValue('만약 참 라면:\n    출력(1)\n아니면:');
        await page.keyboard.press('ControlOrMeta+Z');
        await expect(code).toHaveValue('만약 참 라면:\n    출력(1)\n    아니면:');

        await page.keyboard.press('ControlOrMeta+A');
        await type(page, '시도:\n만약 참 라면:\n출력(1)\n아니면:\n출력(2)\n실패 이유:\n이유를 출력');
        await expect(code).toHaveValue(
            '시도:\n    만약 참 라면:\n        출력(1)\n    아니면:\n        출력(2)\n실패 이유:\n    이유를 출력',
        );
    });

    test('줄 앞의 빈칸에서 Backspace를 누르면 한 단계를 지우고, 되돌리면 살아난다', async ({ page }) => {
        const { code } = await openEmpty(page);
        await type(page, '반복 정수 i = 0 부터 2 까지:');
        await page.keyboard.press('Enter');
        await type(page, '출력(i)');
        await page.keyboard.press('Enter');
        await page.keyboard.press('Backspace');
        await type(page, '출력(9)');
        await expect(code).toHaveValue('반복 정수 i = 0 부터 2 까지:\n    출력(i)\n출력(9)');

        for (const _ of '출력(9)') await page.keyboard.press('ArrowLeft');
        await page.keyboard.press('Tab');
        await type(page, '  ');
        await page.keyboard.press('Backspace');
        await expect(code).toHaveValue(/\n {4}출력\(9\)$/);
        await page.keyboard.press('ControlOrMeta+Z');
        await expect(code).toHaveValue(/\n {6}출력\(9\)$/);
        await page.keyboard.press('Backspace');
        await expect(code).toHaveValue(/\n {4}출력\(9\)$/);
    });

    test('글자 뒤나 고른 글에서는 Backspace가 하나만 지운다', async ({ page }) => {
        const { code } = await openEmpty(page);
        await type(page, '     가  ');
        await page.keyboard.press('Backspace');
        await expect(code).toHaveValue('     가 ');
        await page.keyboard.press('Backspace');
        await page.keyboard.press('Shift+ArrowLeft');
        await page.keyboard.press('Backspace');
        await expect(code).toHaveValue('     ');
    });

    test('Shift+Tab은 한 단계를 내어 쓰고, 커서와 고른 줄을 지킨다', async ({ page }) => {
        const { code } = await openEmpty(page);
        await type(page, '만약 참 라면:');
        await page.keyboard.press('Enter');
        await type(page, '출력(1)');
        await page.keyboard.press('Shift+Tab');
        await expect(code).toHaveValue('만약 참 라면:\n출력(1)');
        await page.keyboard.press('Shift+Tab');
        await expect(code).toBeFocused();
        await type(page, ' ');
        await expect(code).toHaveValue('만약 참 라면:\n출력(1) ');

        await page.keyboard.press('ControlOrMeta+A');
        await page.keyboard.press('Tab');
        await page.keyboard.press('Tab');
        await page.keyboard.press('Shift+Tab');
        await expect(code).toHaveValue('    만약 참 라면:\n    출력(1) ');
        await page.keyboard.press('ControlOrMeta+Z');
        await expect(code).toHaveValue('        만약 참 라면:\n        출력(1) ');
    });

    test('빈 줄에서 Shift+Tab을 눌러도 아랫줄은 그대로다', async ({ page }) => {
        const { code } = await openEmpty(page);
        await page.keyboard.press('Tab');
        await type(page, '\n가');
        await page.keyboard.press('ArrowUp');
        await page.keyboard.press('Shift+Tab');
        await expect(code).toHaveValue('\n    가');
    });

    test('Esc 다음 Shift+Tab은 칸에서 나간다', async ({ page }) => {
        const { code } = await openEmpty(page);
        await page.keyboard.press('Tab');
        await page.keyboard.press('Escape');
        await page.keyboard.press('Shift+Tab');
        await expect(code).not.toBeFocused();
        await expect(code).toHaveValue('    ');
    });

    test('주석과 문자열 속의 콜론 뒤에서는 들여쓰지 않는다', async ({ page }) => {
        const { code } = await openEmpty(page);
        await type(page, '// 합 구하기:');
        await page.keyboard.press('Enter');
        await type(page, '문자 주소 = "https://hongik.dev"');
        await page.keyboard.press('Enter');
        await type(page, '주소를 출력');
        await expect(code).toHaveValue('// 합 구하기:\n문자 주소 = "https://hongik.dev"\n주소를 출력');
    });

    test('넣은 들여쓰기를 되돌리고 다시 살린다', async ({ page }) => {
        const { code } = await openEmpty(page);
        await type(page, '시도:');
        await page.keyboard.press('Enter');
        await page.keyboard.press('Tab');
        await expect(code).toHaveValue('시도:\n        ');
        await page.keyboard.press('ControlOrMeta+Z');
        await expect(code).toHaveValue(/^시도:?$/);
        await page.keyboard.press('ControlOrMeta+Shift+Z');
        await expect(code).toHaveValue('시도:\n        ');
    });

    test('Esc 다음 Tab으로 실행을 거쳐 복원으로 나간다', async ({ page }) => {
        const { box, code } = await openEmpty(page);
        await expect(code).toHaveAccessibleName(/Esc.*Tab/);
        await type(page, '출력(1)');
        await page.keyboard.press('Escape');
        await page.keyboard.press('Tab');
        await expect(box.getByRole('button', { name: '실행' })).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(box.getByRole('button', { name: '복원' })).toBeFocused();
        await expect(code).toHaveValue('출력(1)');
    });

    test('Esc 뒤에 다른 키를 치면 Tab이 다시 들여쓴다', async ({ page }) => {
        const { code } = await openEmpty(page);
        await page.keyboard.press('Escape');
        await type(page, '1');
        await page.keyboard.press('Tab');
        await expect(code).toBeFocused();
        await expect(code).toHaveValue('1    ');
    });

    test('한글을 조합하는 동안의 키는 가로채지 않고, 조합을 끝낸 Enter 뒤에도 들여쓴다', async ({ page }) => {
        const { code } = await openEmpty(page);
        await type(page, '시도:');
        await page.keyboard.press('Enter');
        // 입력기의 Enter: 조합 중인 keydown, 글자 확정, 줄바꿈 순서로 온다. 줄바꿈에는 keydown이 따로 없다.
        const client = await page.context().newCDPSession(page);
        await client.send('Input.imeSetComposition', { text: '가', selectionStart: 1, selectionEnd: 1 });
        const intercepted = await code.evaluate((element) =>
            ['Tab', 'Enter'].map((key) => {
                const event = new KeyboardEvent('keydown', { key, isComposing: true, bubbles: true, cancelable: true });
                element.dispatchEvent(event);
                return event.defaultPrevented;
            }),
        );
        expect(intercepted).toEqual([false, false]);
        await client.send('Input.insertText', { text: '가' });
        await client.send('Input.dispatchKeyEvent', { type: 'char', text: '\r' });
        await expect(code).toHaveValue('시도:\n    가\n    ');
        await type(page, '나');
        await expect(code).toHaveValue('시도:\n    가\n    나');
    });
});

test.describe('직접 낸 오류', () => {
    test('예외 처리 튜토리얼의 계좌가 음수 입금을 거절하고 잔액을 지킨다', async ({ page }) => {
        await page.goto('/docs/tutorials/advanced-exceptions/');
        const box = page.locator('.inline-playground').filter({ hasText: '오류내기' });
        const result = await runAndReadOutput(box);
        expect(result.label).toBe('출력');
        expect(result.text.trim()).toBe('입금 실패: 입금할 금액은 0보다 커야 합니다\n15000');
    });

    test('오류 함수 문서를 사이드바에서 연다', async ({ page }) => {
        await page.goto('/docs/builtin-functions/io/');
        await page.locator('#starlight__sidebar').getByRole('link', { name: '오류 함수' }).click();
        await expect(page).toHaveURL(/\/docs\/builtin-functions\/error\/$/);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('오류 함수');
    });
});

test.describe('클래스와 상속 튜토리얼', () => {
    test('생성자가 담지 않은 성적이 기본값인 빈 배열에서 시작한다', async ({ page }) => {
        await page.goto('/docs/tutorials/advanced-oop/');
        const result = await runAndReadOutput(example(page, 0));
        expect(result.label).toBe('출력');
        expect(result.text.trim()).toBe('홍길동 (20세)\n85.0');
    });
});

test.describe('조사로 부르기 튜토리얼', () => {
    test('변수와 타입 다음에 읽고, 연산자로 이어진다', async ({ page }) => {
        await page.goto('/docs/tutorials/basics-variables/');
        await page.locator('a[rel="next"]').click();
        await expect(page).toHaveURL(/\/docs\/tutorials\/basics-particles\/$/);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('조사로 부르기');
        await expect(page.locator('a[rel="next"]')).toHaveAttribute('href', '/docs/tutorials/basics-operators/');
    });

    test('실행 예제가 본문에 적은 결과를 낸다', async ({ page }) => {
        await page.goto('/docs/tutorials/basics-particles/');
        const outputs = ['홍길동\n25', '[세종, 장영실]\n[세종, 장영실, 홍길동]', '모두 2명\n첫 이름은 2글자'];
        await expect(page.locator('.inline-playground')).toHaveCount(outputs.length);
        for (const [index, text] of outputs.entries()) {
            const result = await runAndReadOutput(example(page, index));
            expect(result.label).toBe('출력');
            expect(result.text.trim()).toBe(text);
        }
    });

    test('함수 작성하기의 조사 예제가 돈다', async ({ page }) => {
        await page.goto('/docs/tutorials/intermediate-functions/');
        const box = page.locator('.inline-playground').filter({ hasText: '보내기' });
        const result = await runAndReadOutput(box);
        expect(result.text.trim()).toBe('철수에게: 안녕\n영희에게: 생일 축하해');
    });
});

test.describe('연습 문제의 답', () => {
    for (const [path, count] of [
        ['basics-variables', 3],
        ['basics-particles', 1],
        ['basics-operators', 1],
        ['basics-conditionals', 1],
        ['intermediate-arrays', 1],
    ] as const) {
        test(`${path}의 답은 접혀 있고, 펼치면 플레이그라운드에서 열 수 있다`, async ({ page }) => {
            await page.goto(`/docs/tutorials/${path}/`);
            const answers = page.locator('details').filter({ has: page.locator('summary', { hasText: '답 보기' }) });
            await expect(answers).toHaveCount(count);
            for (const answer of await answers.all()) {
                const link = answer.getByRole('link', { name: '플레이그라운드에서 열기' });
                await expect(answer.locator('pre')).toBeHidden();
                await answer.locator('summary').click();
                await expect(answer.locator('pre')).toBeVisible();
                await expect(link).toBeVisible();
            }
        });
    }
});

test.describe('실행해보기 링크', () => {
    test('스크립트를 받기 전부터 누를 수 있다', async ({ request }) => {
        const html = await (await request.get('/docs/getting-started/first-program/')).text();
        const [, hash] = /<a href="\/playground\/(#code=[^"]*)"[^>]*class="run-code-button"/.exec(html)!;
        expect(readSharedCode('', hash!)).toEqual({ kind: 'code', code: '출력("안녕하세요, hong-ik!")' });
    });

    test('링크를 따라가면 플레이그라운드 편집기에 예제 코드가 들어간다', async ({ page }) => {
        await page.goto('/docs/getting-started/first-program/');
        const link = page.getByRole('link', { name: '실행해보기' }).first();
        const href = await link.getAttribute('href');
        expect(href).toMatch(/^\/playground\/#code=/);
        await page.goto(href!);
        await expect(page.locator('.monaco-editor .view-lines').first()).toContainText('안녕하세요, hong-ik!', { timeout: 15_000 });
    });
});

test.describe('플레이그라운드에서 열기 링크', () => {
    const LINK = '플레이그라운드에서 열기';

    test('조사로 부르기의 첫 예제는 바로 돌고, 나머지 예제에는 링크가 하나씩 있다', async ({ page }) => {
        await page.goto('/docs/language-reference/particles/');
        const box = page.locator('.inline-playground');
        await expect(box).toHaveCount(1);
        expect((await runAndReadOutput(box)).text.trim()).toBe('홍길동\n[철수, 영희, 민수]');
        await expect(box.getByRole('link', { name: LINK })).toHaveCount(0);

        const frames = page.locator('.expressive-code').filter({ visible: true });
        await expect(frames).toHaveCount(10);
        await expect(page.getByRole('link', { name: LINK })).toHaveCount(9);
    });

    test('실행해보기 링크가 있는 예제에는 겹치지 않는다', async ({ page }) => {
        await page.goto('/docs/getting-started/first-program/');
        const box = page.locator('.run-code-wrapper');
        await expect(box.getByRole('link', { name: '실행해보기' })).toHaveCount(1);
        await expect(box.getByRole('link', { name: LINK })).toHaveCount(0);
    });

    test('누르면 새 창의 플레이그라운드에 그 예제가 열린다', async ({ page }) => {
        await page.goto('/docs/language-reference/particles/');
        const opened = page.waitForEvent('popup');
        await page.getByRole('link', { name: LINK }).first().click();
        const playground = await opened;
        await expect(playground.locator('.monaco-editor .view-lines').first()).toContainText('점수들의 합계', { timeout: 15_000 });
    });

    test('다른 파일이 있어야 도는 조각에는 링크가 없다', async ({ page }) => {
        await page.goto('/docs/language-reference/modules/');
        const imports = page.locator('.expressive-code').filter({ hasText: /^가져오기/ });
        await expect(imports).toHaveCount(4);
        await expect(imports.getByRole('link', { name: LINK })).toHaveCount(0);
        await expect(page.getByRole('link', { name: LINK })).toHaveCount(3);
    });

    test('모든 문서의 링크가 바로 위 코드에서 만들어지고, 오류 없이 도는 코드를 연다', async ({ page, request }) => {
        test.setTimeout(120_000);
        const sitemap = await (await request.get('/sitemap-0.xml')).text();
        const paths = Array.from(sitemap.matchAll(/<loc>[^<]*?(\/docs\/[^<]*)<\/loc>/g), (match) => match[1]!);
        const examples: { path: string; code: string }[] = [];
        const handwritten: string[] = [];
        for (const path of paths) {
            const html = await (await request.get(path)).text();
            for (const [, hash] of html.matchAll(/<a class="open-in-playground" href="[^"#]*(#[^"]*)"/g)) {
                const shared = readSharedCode('', hash!);
                examples.push({ path, code: shared.kind === 'code' ? shared.code : `읽을 수 없는 링크 ${hash}` });
            }
            for (const [link] of html.matchAll(/<a [^>]*href="\/playground\/[?#]code=[^>]*>/g)) {
                if (!/class="(open-in-playground|run-code-button)"/.test(link)) handwritten.push(`${path} ${link}`);
            }
        }
        expect(examples.length).toBeGreaterThan(250);
        expect(handwritten).toEqual([]);

        await page.goto('/docs/');
        const failures = await page.evaluate(async (all) => {
            const worker = new Worker('/hongik-worker.js');
            let id = 0;
            const send = (message: object) =>
                new Promise<{ type: string; message?: string; result?: string }>((resolve) => {
                    worker.onmessage = (event) => resolve(event.data);
                    worker.postMessage({ id: ++id, ...message });
                });
            await send({ type: 'init', wasmUrl: '/hongik-wasm.js' });
            const failed: string[] = [];
            for (const { path, code } of all) {
                await send({ type: 'reset' });
                const response = await send({ type: 'execute', code, input: '1\n2', timeoutMs: 5_000 });
                const raw = response.result ?? response.message ?? '';
                if (response.type !== 'execute' || !JSON.parse(raw).success) failed.push(`${path}\n${code}\n${raw}`);
            }
            worker.terminate();
            return failed;
        }, examples);
        expect(failures).toEqual([]);
    });

    test('코드 아래에 적은 출력이 실제 출력과 같다', async ({ page, request }) => {
        test.setTimeout(120_000);
        const sitemap = await (await request.get('/sitemap-0.xml')).text();
        const paths = Array.from(sitemap.matchAll(/<loc>[^<]*?(\/docs\/[^<]*)<\/loc>/g), (match) => match[1]!);
        await page.goto('/docs/');
        const shown = await page.evaluate(async (all) => {
            const found: { path: string; href: string; expected: string }[] = [];
            for (const path of all) {
                const html = await (await fetch(path)).text();
                const content = new DOMParser().parseFromString(html, 'text/html').querySelector('.sl-markdown-content');
                for (const label of content?.querySelectorAll('p') ?? []) {
                    if (!/^(출력|실행 결과):$/.test(label.textContent!.trim())) continue;
                    const href = label.previousElementSibling?.querySelector('a.open-in-playground')?.getAttribute('href');
                    const lines = label.nextElementSibling?.querySelectorAll('.ec-line');
                    if (!href || !lines) continue;
                    found.push({ path, href, expected: Array.from(lines, (line) => line.textContent!.trimEnd()).join('\n') });
                }
            }
            return found;
        }, paths);
        expect(shown.length).toBeGreaterThan(30);

        const examples = shown.map(({ path, href, expected }) => {
            const shared = readSharedCode('', href.slice(href.indexOf('#')));
            return { path, expected, code: shared.kind === 'code' ? shared.code : `읽을 수 없는 링크 ${href}` };
        });
        const different = await page.evaluate(async (all) => {
            const worker = new Worker('/hongik-worker.js');
            let id = 0;
            const send = (message: object) =>
                new Promise<{ message?: string; result?: string }>((resolve) => {
                    worker.onmessage = (event) => resolve(event.data);
                    worker.postMessage({ id: ++id, ...message });
                });
            await send({ type: 'init', wasmUrl: '/hongik-wasm.js' });
            const failed: string[] = [];
            for (const { path, code, expected } of all) {
                await send({ type: 'reset' });
                const response = await send({ type: 'execute', code, input: '1\n2', timeoutMs: 5_000 });
                const raw = response.result ?? response.message ?? '';
                if (!raw.startsWith('{') || String(JSON.parse(raw).output).trimEnd() !== expected.trimEnd()) {
                    failed.push(`${path}\n${code}\n적은 출력:\n${expected}\n실제:\n${raw}`);
                }
            }
            worker.terminate();
            return failed;
        }, examples);
        expect(different).toEqual([]);
    });
});

test('문장 예제에서 체력과 명단을 바꾸고 정렬한 사본과 원본을 확인한다', async ({ page }) => {
    await page.goto('/docs/language-reference/sentences/');
    const battle = example(page, 0);
    expect((await runAndReadOutput(battle)).text).toContain('4회 후 체력: -2');
    const roster = example(page, 1);
    expect((await runAndReadOutput(roster)).text).toContain('영희님, 다시 오셨네요!');
    await replaceCode(roster, '배열 명단 = ["영희"]\n명단에 "민수"가 없다면:\n    "새 회원"을 출력한다');
    expect((await runAndReadOutput(roster)).text).toContain('새 회원');
    expect((await runAndReadOutput(example(page, 2))).text).toContain('[72, 85, 91]\n[85, 72, 91]');
});
