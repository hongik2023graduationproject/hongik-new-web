import { test, expect } from '@playwright/test';
import type { APIRequestContext, Page } from '@playwright/test';

// 검색 결과와 공유 미리보기가 읽는 머리말, 길을 잃은 방문자가 만나는 화면을 본다.

const sitePaths = async (request: APIRequestContext) => {
    const sitemap = await (await request.get('/sitemap-0.xml')).text();
    return Array.from(sitemap.matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g), (match) => match[1]!);
};

const meta = (page: Page, name: string) => page.locator(`meta[name="${name}"], meta[property="${name}"]`);

test('모든 페이지의 설명이 서로 다르다', async ({ request }) => {
    const paths = await sitePaths(request);
    expect(paths.length).toBeGreaterThan(50);

    const pathsByDescription = new Map<string, string[]>();
    for (const path of paths) {
        const html = await (await request.get(path)).text();
        const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
        pathsByDescription.set(description, [...(pathsByDescription.get(description) ?? []), path]);
    }
    expect(pathsByDescription.get('')).toBeUndefined();
    expect([...pathsByDescription.values()].filter((shared) => shared.length > 1)).toEqual([]);
});

for (const colorScheme of ['light', 'dark'] as const) {
    test(`플레이그라운드의 주소창 색이 화면 바탕과 같다 (${colorScheme})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto('/playground/');
        const { paper, declared } = await page.evaluate(() => ({
            paper: getComputedStyle(document.documentElement).getPropertyValue('--paper').trim(),
            declared: Array.from(document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'))
                .filter((tag) => matchMedia(tag.media).matches)
                .map((tag) => tag.content),
        }));
        expect(declared).toEqual([paper]);
    });
}

test('플레이그라운드를 공유하면 큰 그림이 함께 보인다', async ({ page, request }) => {
    await page.goto('/playground/');
    await expect(meta(page, 'twitter:card')).toHaveAttribute('content', 'summary_large_image');
    for (const name of ['og:image', 'twitter:image']) {
        const image = new URL((await meta(page, name).getAttribute('content'))!);
        expect(image.origin).toBe('https://hongik.tolelom.xyz');
        expect((await request.get(image.pathname)).headers()['content-type']).toBe('image/png');
    }
});

test('없는 주소로 오면 갈 곳을 알려 준다', async ({ page, request }) => {
    const response = await page.goto('/docs/nope/');
    expect(response!.status()).toBe(404);
    const content = page.locator('main');
    await expect(content).toContainText('페이지를 찾을 수 없습니다');
    for (const [name, path] of [
        ['홍익 소개', '/'],
        ['문서 홈', '/docs/'],
        ['조사로 부르기', '/docs/tutorials/basics-particles/'],
        ['플레이그라운드', '/playground/'],
    ] as const) {
        await expect(content.getByRole('link', { name })).toHaveAttribute('href', path);
        expect((await request.get(path)).ok()).toBe(true);
    }
});

test('소개 페이지의 머리글에서 영어 안내로 갈 수 있다', async ({ page }) => {
    await page.goto('/');
    const english = page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: 'English' });
    await expect(english).toHaveAttribute('href', 'https://github.com/hongik2023graduationproject/hong-ik/blob/main/README_EN.md');
    await expect(english).toHaveAttribute('lang', 'en');
});

for (const [word, title] of [
    ['break', '반복 … 동안 (while)'],
    ['continue', '반복 … 동안 (while)'],
    ['딕셔너리', '사전 (Dictionary)'],
    ['무작위', '수학 함수'],
    ['형변환', '타입 변환'],
    ['리스트', '배열 (Array)'],
    ['len', '배열 & 컬렉션 함수'],
    ['주석', '첫 프로그램'],
] as const) {
    test(`문서 검색: ${word} → ${title}`, async ({ page }) => {
        await page.goto('/docs/');
        await page.locator('site-search button[data-open-modal]').click();
        await page.locator('.pagefind-ui__search-input').fill(word);
        const pages = page.locator('.pagefind-ui__result-title:not(.pagefind-ui__result-nested *)');
        await expect(pages.filter({ hasText: title }).first()).toBeVisible({ timeout: 10_000 });
    });
}

for (const open of ['버튼', '단축키'] as const) {
    test(`검색 틀이 늦게 와도 창이 열려 있으면 바로 칠 수 있다 (${open})`, async ({ page }) => {
        let release = () => {};
        const released = new Promise<void>((resolve) => (release = resolve));
        await page.route('**/_astro/ui-core*.js', async (route) => {
            await released;
            await route.continue();
        });
        await page.goto('/docs/');
        const button = page.locator('site-search button[data-open-modal]');
        await expect(button).toBeEnabled();
        if (open === '버튼') await button.click();
        else await page.keyboard.press('ControlOrMeta+k');
        await expect(page.locator('site-search dialog')).toBeVisible();
        release();
        const input = page.locator('.pagefind-ui__search-input');
        await expect(input).toBeFocused();
        await page.keyboard.type('주석', { delay: 30 });
        await expect(input).toHaveValue('주석');
    });
}
