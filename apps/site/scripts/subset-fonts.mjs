// 글이 고정된 곳에서 쓰는 글자만 담은 글꼴을 만든다. 글꼴 패키지는 한글을 100개 안팎의 조각으로 나누는데, 짧은 글도
// 글자가 여러 조각에 흩어져 있어 조각을 통째로 받으면 소개 페이지 하나에 1MB가 넘는다.
//
//   landing.css  소개 페이지의 본문·제목·코드 글꼴
//   brand.css    문서와 플레이그라운드의 로고 옆 이름, 문서 제목
//
// 결과는 src/styles/fonts/에 두고 커밋하지 않는다. dev와 build가 먼저 실행한다.
import { createRequire } from 'node:module';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

const require = createRequire(import.meta.url);
const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(site, 'src/styles/fonts');

const DISPLAY = { css: '@fontsource-variable/hahmlet/index.css', axes: { wght: { min: 600, max: 700 } } };
const BODY = { css: 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css', axes: { wght: { min: 400, max: 700 } } };
const CODE = [{ css: '@fontsource/nanum-gothic-coding/400.css' }, { css: '@fontsource/nanum-gothic-coding/700.css' }];
const ASCII = Array.from({ length: 95 }, (_, index) => String.fromCharCode(32 + index)).join('');

const landingSources = ['src/pages/index.astro', 'src/features/landing/samples.ts', 'src/features/landing/SampleRunner.astro'];
const landingText = (await Promise.all(landingSources.map((file) => readFile(resolve(site, file), 'utf8')))).join('') + ASCII;

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await writeCss('landing', landingText, [DISPLAY, BODY, ...CODE]);
await writeCss('brand', '홍익' + (await docsTitles()) + ASCII, [DISPLAY]);

async function docsTitles() {
    const docs = resolve(site, 'src/content/docs');
    const pages = (await readdir(docs, { recursive: true })).filter((file) => /\.mdx?$/.test(file));
    const sources = await Promise.all(pages.map((file) => readFile(resolve(docs, file), 'utf8')));
    return sources.map((source) => /^title:(.*)$/m.exec(source)?.[1] ?? '').join('');
}

async function writeCss(name, text, fonts) {
    const rules = await Promise.all(fonts.map((font, index) => subsetFamily(`${name}-${index}`, text, font)));
    await writeFile(resolve(output, `${name}.css`), rules.flat().join('\n'));
}

async function subsetFamily(prefix, text, { css, axes }) {
    const cssPath = require.resolve(css);
    const faces = (await readFile(cssPath, 'utf8')).match(/@font-face\s*{[^}]*}/g) ?? [];
    const remaining = new Set([...text].filter((letter) => letter > ' ' || letter === ' '));
    const rules = [];
    for (const face of faces) {
        const covers = parseRanges(/unicode-range:\s*([^;}]+)/.exec(face)?.[1] ?? 'U+0-10FFFF');
        const letters = [...remaining].filter((letter) => covers(letter.codePointAt(0)));
        if (letters.length === 0) continue;
        letters.forEach((letter) => remaining.delete(letter));

        const url = /url\(["']?([^"')]+\.woff2)["']?\)/.exec(face)[1];
        const file = `${prefix}-${rules.length}.woff2`;
        const font = await readFile(resolve(dirname(cssPath), url));
        await writeFile(resolve(output, file), await subsetFont(font, letters.join(''), { targetFormat: 'woff2', variationAxes: axes }));
        const range = letters.map((letter) => `U+${letter.codePointAt(0).toString(16)}`).join(', ');
        const property = (key) => new RegExp(`${key}:\\s*([^;}]+)`).exec(face)?.[1].trim();
        rules.push(
            `@font-face { font-family: ${property('font-family')}; font-style: normal; font-display: swap; ` +
                `font-weight: ${property('font-weight')}; src: url('./${file}') format('woff2'); unicode-range: ${range}; }`,
        );
    }
    return rules;
}

function parseRanges(value) {
    const ranges = value.split(',').map((part) => {
        const [start, end = start] = part.trim().replace(/^U\+/i, '').split('-');
        return [parseInt(start.replaceAll('?', '0'), 16), parseInt(end.replaceAll('?', 'F'), 16)];
    });
    return (code) => ranges.some(([start, end]) => start <= code && code <= end);
}
