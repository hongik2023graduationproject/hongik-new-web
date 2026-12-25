import { test, expect, type Browser, type Page } from '@playwright/test';

const MAC_USER_AGENT =
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';

const editorInput = (page: Page) => page.locator('.monaco-editor .inputarea, .monaco-editor .native-edit-context').first();
const suggestions = (page: Page) => page.locator('.suggest-widget.visible');
const findBar = (page: Page) => page.locator('.find-widget.visible');
const separator = (page: Page) => page.getByRole('separator', { name: '에디터와 콘솔 영역 크기 조절' });

async function openWith(page: Page, code: string): Promise<void> {
    await page.goto(`/playground/?code=${encodeURIComponent(code)}`);
    await page.locator('.monaco-editor .view-lines').first().waitFor({ timeout: 15_000 });
}

async function focusEditor(page: Page): Promise<void> {
    await page.locator('.monaco-editor .view-lines').first().click();
    await expect(editorInput(page)).toBeFocused();
    await page.keyboard.press('Control+Home');
}

async function codeLength(page: Page): Promise<string> {
    return (await page.getByText(/^\d+자$/).textContent()) ?? '';
}

test.describe('playground 키보드', () => {
    test('에디터에서 Esc 다음 Tab을 누르면 다음 자리로 나간다', async ({ page }) => {
        await openWith(page, '출력(1)');
        await focusEditor(page);
        await page.keyboard.press('Escape');
        await page.keyboard.press('Tab');
        await expect(separator(page)).toBeFocused();
        expect(await codeLength(page)).toBe('5자');
        await expect(page.locator('.monaco-aria-container')).toHaveText('');
    });

    test('에디터에서 Esc 다음 Shift+Tab을 누르면 앞자리로 나가고, 돌아오면 Tab이 다시 들여쓴다', async ({ page }) => {
        await openWith(page, '출력(1)');
        await focusEditor(page);
        await page.keyboard.press('Escape');
        await page.keyboard.press('Shift+Tab');
        await expect(page.getByRole('button', { name: '새 탭 추가' })).toBeFocused();

        await page.keyboard.press('Tab');
        await expect(editorInput(page)).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(editorInput(page)).toBeFocused();
        await expect(page.getByText('9자', { exact: true })).toBeVisible();
    });

    test('Esc 뒤에 다른 키를 누르면 Tab이 들여쓴다', async ({ page }) => {
        await openWith(page, '출력(1)');
        await focusEditor(page);
        await page.keyboard.press('Escape');
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('ArrowLeft');
        await page.keyboard.press('Tab');
        await expect(editorInput(page)).toBeFocused();
        await expect(page.getByText('9자', { exact: true })).toBeVisible();
    });

    test('글을 고른 채로도 Esc 다음 Tab으로 나가고 고른 글은 그대로 남는다', async ({ page }) => {
        await openWith(page, '출력(1)');
        await focusEditor(page);
        await page.keyboard.press('Control+a');
        await expect(page.locator('.monaco-editor .selected-text')).not.toHaveCount(0);
        await page.keyboard.press('Escape');
        await expect(page.locator('.monaco-editor .selected-text')).toHaveCount(0);
        await page.keyboard.press('Tab');
        await expect(separator(page)).toBeFocused();
        expect(await codeLength(page)).toBe('5자');
    });

    test('자동 완성이 열려 있으면 Esc는 자동 완성만 닫는다', async ({ page }) => {
        await openWith(page, '\n');
        await focusEditor(page);
        await page.keyboard.press('Control+Space');
        await expect(suggestions(page)).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(suggestions(page)).toHaveCount(0);
        await page.keyboard.press('Tab');
        await expect(editorInput(page)).toBeFocused();
        await expect(page.getByText('5자', { exact: true })).toBeVisible();

        await page.keyboard.press('Escape');
        await page.keyboard.press('Tab');
        await expect(separator(page)).toBeFocused();
    });

    test('자동 완성으로 넣은 틀을 채우다가도 Esc 다음 Tab으로 나간다', async ({ page }) => {
        await openWith(page, '\n');
        await focusEditor(page);
        await page.keyboard.insertText('만약');
        await page.keyboard.press('Control+Space');
        await suggestions(page).locator('.monaco-list-row').filter({ hasText: '만약-라면' }).click();
        await expect(page.locator('.monaco-editor .snippet-placeholder').first()).toBeAttached();
        await page.keyboard.press('Escape');
        await page.keyboard.press('Tab');
        await expect(separator(page)).toBeFocused();
    });

    test('찾기 창이 열려 있으면 Esc는 찾기 창만 닫는다', async ({ page }) => {
        await openWith(page, '출력(1)');
        await focusEditor(page);
        await page.keyboard.press('Control+f');
        await expect(findBar(page)).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(findBar(page)).toHaveCount(0);
        await expect(editorInput(page)).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(editorInput(page)).toBeFocused();
    });

    test('Ctrl+M을 켜 두면 Esc 없이도 Tab으로 나간다', async ({ page }) => {
        await openWith(page, '출력(1)');
        await focusEditor(page);
        await page.keyboard.press('Control+m');
        await page.keyboard.press('Tab');
        await expect(separator(page)).toBeFocused();
    });

    test('Ctrl+/로 줄을 주석으로 바꾸고 되돌린다', async ({ page }) => {
        await openWith(page, '출력(1)');
        await focusEditor(page);
        const code = page.locator('.monaco-editor .view-lines').first();
        await page.keyboard.press('Control+/');
        await expect(code).toHaveText('// 출력(1)');
        await page.keyboard.press('Control+/');
        await expect(code).toHaveText('출력(1)');
    });

    test('Mac에서도 도움말에 적힌 Ctrl+/와 Cmd+/가 모두 주석을 켜고 끈다', async ({ browser }) => {
        const page = await openAsMac(browser);
        await openWith(page, '출력(1)');
        await page.locator('.monaco-editor .view-lines').first().click();
        const code = page.locator('.monaco-editor .view-lines').first();
        await page.keyboard.press('Control+/');
        await expect(code).toHaveText('// 출력(1)');
        await page.keyboard.press('Meta+/');
        await expect(code).toHaveText('출력(1)');
        await page.context().close();
    });

    test('튜토리얼이 떠 있으면 에디터에 초점이 있어도 Esc가 튜토리얼을 닫는다', async ({ page }) => {
        await openWith(page, '출력(1)');
        await page.getByRole('button', { name: '단축키 도움말' }).click();
        await page.getByRole('button', { name: '튜토리얼 다시 보기' }).click();
        const tutorial = page.getByRole('dialog', { name: '온보딩 튜토리얼' });
        await expect(tutorial).toBeVisible();
        await expect(page.getByRole('dialog', { name: '키보드 단축키' })).toHaveCount(0);
        await editorInput(page).focus();
        await page.keyboard.press('Escape');
        await expect(tutorial).toHaveCount(0);
    });

    test('다시 연 튜토리얼에서 Enter는 다음 단계로만 넘기고, 고른 버튼이 있으면 그 버튼을 누른다', async ({ page }) => {
        await openWith(page, '출력(1)');
        const tutorial = page.getByRole('dialog', { name: '온보딩 튜토리얼' });
        const help = page.getByRole('dialog', { name: '키보드 단축키' });
        const replay = async () => {
            await page.getByRole('button', { name: '단축키 도움말' }).click();
            await page.getByRole('button', { name: '튜토리얼 다시 보기' }).click();
            await expect(tutorial).toContainText('1 / 5');
            await expect(help).toHaveCount(0);
        };

        await replay();
        for (const step of [2, 3, 4, 5]) {
            await page.keyboard.press('Enter');
            await expect(tutorial).toContainText(`${step} / 5`);
            await expect(help).toHaveCount(0);
        }
        await page.keyboard.press('Enter');
        await expect(tutorial).toHaveCount(0);
        await expect(help).toHaveCount(0);

        await replay();
        await editorInput(page).focus();
        await page.keyboard.press('Enter');
        await expect(tutorial).toContainText('2 / 5');
        expect(await codeLength(page)).toBe('5자');
        await tutorial.getByRole('button', { name: '다음' }).focus();
        await page.keyboard.press('Enter');
        await expect(tutorial).toContainText('3 / 5');
        await tutorial.getByRole('button', { name: '이전' }).focus();
        await page.keyboard.press('Enter');
        await expect(tutorial).toContainText('2 / 5');
        await tutorial.getByRole('button', { name: '건너뛰기' }).focus();
        await page.keyboard.press('Enter');
        await expect(tutorial).toHaveCount(0);
    });

    test('에디터의 이름과 도움말에 나가는 키를 적는다', async ({ page }) => {
        await openWith(page, '출력(1)');
        await expect(editorInput(page)).toHaveAccessibleName(/Esc.*Tab/);
        await page.getByRole('button', { name: '단축키 도움말' }).click();
        await expect(page.getByRole('dialog')).toContainText('에디터에서 나가기');
        await expect(page.getByRole('dialog')).toContainText('Esc 다음 Tab');
    });
});

async function openAsMac(browser: Browser): Promise<Page> {
    const context = await browser.newContext({ userAgent: MAC_USER_AGENT });
    await context.addInitScript(() => Object.defineProperty(navigator, 'platform', { get: () => 'MacIntel' }));
    return context.newPage();
}

// Monaco는 앞 글자의 낱말 분석이 끝나야 들여쓰고 완성 창도 띄우므로 사람처럼 사이를 두고 친다.
async function type(page: Page, text: string): Promise<void> {
    await page.keyboard.type(text, { delay: 30 });
}

async function openEmpty(page: Page): Promise<void> {
    await openWith(page, '1');
    await focusEditor(page);
    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.press('Delete');
}

const shownLines = (page: Page) =>
    page.locator('.monaco-editor .view-line').evaluateAll((elements) =>
        elements
            .map((element) => ({ top: parseFloat((element as HTMLElement).style.top), text: element.textContent ?? '' }))
            .sort((first, second) => first.top - second.top)
            .map(({ text }) => text.replaceAll('\u00a0', ' ')),
    );

test.describe('playground 자동 들여쓰기', () => {
    async function expectTyped(page: Page, lines: string[], indented: string[]): Promise<void> {
        await openEmpty(page);
        for (const [index, line] of lines.entries()) {
            if (index > 0) await page.keyboard.press('Enter');
            await type(page, line);
        }
        await expect.poll(() => shownLines(page)).toEqual(indented);
    }

    test('콜론으로 끝난 줄 다음은 한 단계 들여쓴다', async ({ page }) => {
        await expectTyped(page, ['함수 인사():', '만약 참 라면: // 늘', '출력(1)', '출력(2)'], [
            '함수 인사():',
            '    만약 참 라면: // 늘',
            '        출력(1)',
            '        출력(2)',
        ]);
    });

    test('아니면과 실패는 짝이 되는 줄에 맞춘다', async ({ page }) => {
        await expectTyped(page, ['만약 참 라면:', '출력(1)', '아니면:', '출력(2)'], [
            '만약 참 라면:',
            '    출력(1)',
            '아니면:',
            '    출력(2)',
        ]);
        await expectTyped(page, ['시도:', '출력(1)', '실패 이유:', '이유를 출력'], [
            '시도:',
            '    출력(1)',
            '실패 이유:',
            '    이유를 출력',
        ]);
    });

    test('바깥 만약에 맞춰 내어 쓴 아니면은 그 자리에 두고, 되돌리기로 옮긴 자리를 푼다', async ({ page }) => {
        await expectTyped(page, ['만약 가 라면:', '만약 나 라면:', '출력(1)'], [
            '만약 가 라면:',
            '    만약 나 라면:',
            '        출력(1)',
        ]);
        await page.keyboard.press('Enter');
        await page.keyboard.press('Backspace');
        await page.keyboard.press('Backspace');
        await type(page, '아니면:');
        await page.keyboard.press('Enter');
        await type(page, '출력(2)');
        await expect.poll(async () => (await shownLines(page)).slice(3)).toEqual(['아니면:', '    출력(2)']);

        await expectTyped(page, ['시도:', '출력(1)', '실패 이유:'], ['시도:', '    출력(1)', '실패 이유:']);
        await page.keyboard.press('Control+Z');
        await expect.poll(async () => (await shownLines(page))[2]).toBe('    실패 이유:');
    });

    test('비교 안에서 끝난 시도의 실패는 시도에 맞춘다', async ({ page }) => {
        await expectTyped(page, ['시도:', '비교 1:', '기본:', '출력(1)', '실패 이유:', '이유를 출력'], [
            '시도:',
            '    비교 1:',
            '        기본:',
            '            출력(1)',
            '실패 이유:',
            '    이유를 출력',
        ]);
    });

    test('주석과 문자열 속의 콜론 뒤에서는 들여쓰지 않는다', async ({ page }) => {
        const lines = ['// 합 구하기:', '문자 주소 = "https://hongik.dev"', '주소를 출력'];
        await expectTyped(page, lines, lines);
    });

    test('경우는 비교 안에 두고, 실패로 시작하는 이름은 내어 쓰지 않는다', async ({ page }) => {
        await expectTyped(page, ['비교 1:', '경우 1:', '실패횟수 = 1'], [
            '비교 1:',
            '    경우 1:',
            '        실패횟수 = 1',
        ]);
    });
});

test.describe('playground 자동 완성', () => {
    for (const line of ['합 += i', '정수 x = s', '정수 x = w']) {
        test(`완성 창이 떠 있어도 ${line} 다음의 Enter는 줄을 바꾼다`, async ({ page }) => {
            await openEmpty(page);
            await type(page, line);
            await expect(suggestions(page)).toBeVisible();
            await page.keyboard.press('Enter');
            await type(page, 'i += 1');
            await expect.poll(() => shownLines(page)).toEqual([line, 'i += 1']);
        });
    }

    test('실행한 뒤 남은 완성 창이 있어도 Enter는 줄을 바꾼다', async ({ page }) => {
        await openEmpty(page);
        await type(page, '문자 이름 = "민수"');
        await page.keyboard.press('Enter');
        await type(page, '이름을 출력');
        await expect(suggestions(page)).toBeVisible();
        await page.keyboard.press('Control+Enter');
        await expect(page.getByText('실행 시간:')).toBeVisible({ timeout: 15_000 });
        await page.keyboard.press('Enter');
        await type(page, '"안녕"을 출력');
        await expect.poll(() => shownLines(page)).toEqual(['문자 이름 = "민수"', '이름을 출력', '"안녕"을 출력']);
    });

    test('Tab은 고른 완성을 넣고, 도움말이 그 키를 알려 준다', async ({ page }) => {
        await openEmpty(page);
        await type(page, '아니');
        await expect(suggestions(page).locator('.monaco-list-row.focused')).toContainText('아니면');
        await page.keyboard.press('Tab');
        await expect.poll(async () => (await shownLines(page))[0]).toMatch(/^아니면/);

        await page.getByRole('button', { name: '단축키 도움말' }).click();
        await expect(page.getByRole('dialog')).toContainText('자동 완성 고르기');
    });

    test('완성으로 넣은 자리에 따옴표와 괄호를 치면 닫는 짝이 남지 않는다', async ({ page }) => {
        for (const [value, call] of [
            ['"안녕"', '출력("안녕")'],
            ['"안녕!")', '출력("안녕!")'],
            ['"{이름}")', '출력("{이름}")'],
            ['[1, 2])', '출력([1, 2])'],
        ] as const) {
            await openEmpty(page);
            await type(page, '출');
            await expect(suggestions(page).locator('.monaco-list-row.focused')).toContainText('출력');
            await page.keyboard.press('Tab');
            await expect(page.locator('.monaco-editor .selected-text')).not.toHaveCount(0);
            await type(page, value);
            await expect.poll(() => shownLines(page)).toEqual([call]);
        }
    });
});

test.describe('playground 문자열 속의 괄호와 따옴표', () => {
    for (const line of [
        '문자 설정 = "\\{\\"포트\\": 3000\\}"',
        '출력("{{ \\"키\\": 1 }}")',
        '"중괄호 \\{ 하나"를 출력',
        '"{이름}님"을 출력',
        '출력("속상해요 :(")',
        '출력("{학생["이름"]}: [{점수[0]}]")',
    ]) {
        test(`${line} 뒤에 짝이 남지 않는다`, async ({ page }) => {
            await openEmpty(page);
            await type(page, line);
            await expect.poll(() => shownLines(page)).toEqual([line]);
        });
    }

    test('여러 줄 문자열을 닫으면 닫는 따옴표가 하나만 남는다', async ({ page }) => {
        for (const quote of ['"', "'"]) {
            await openEmpty(page);
            await type(page, `문자 글 = ${quote}가`);
            await page.keyboard.press('Enter');
            await type(page, `{이름}(나!${quote}`);
            await page.keyboard.press('Enter');
            await type(page, `출력(${quote}끝!${quote})`);
            await expect
                .poll(() => shownLines(page))
                .toEqual([`문자 글 = ${quote}가`, `{이름}(나!${quote}`, `출력(${quote}끝!${quote})`]);
        }
    });
});
