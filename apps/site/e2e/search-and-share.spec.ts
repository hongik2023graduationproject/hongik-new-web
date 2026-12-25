import { test, expect } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';

// 검색 결과와 공유 미리보기가 읽는 머리말, 길을 잃은 방문자가 만나는 화면을 본다.

const sitePaths = async (request: APIRequestContext) => {
    const sitemap = await (await request.get('/sitemap-0.xml')).text();
    return Array.from(sitemap.matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g), (match) => match[1]!);
};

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
