// 한글 글꼴을 필요한 만큼만 받게 나눈다.
//
//   landing.css  소개 페이지: 글이 고정돼 있어 쓰는 글자만 담는다. 묶음째 받으면 글자가 흩어져 있어 1MB가 넘는다.
//   code.css     문서와 플레이그라운드의 코드 글꼴: 어떤 글자가 나올지 몰라 전부 담되, 글자 묶음별 파일로 나눈다.
//                D2Coding 패키지에는 굵기마다 1.5MB짜리 통파일만 있다.
//
// 결과는 src/styles/fonts/에 두고 커밋하지 않는다. dev와 build가 먼저 실행한다.
import { createRequire } from 'node:module';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

const require = createRequire(import.meta.url);
const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(site, 'src/styles/fonts');

const BODY = [400, 500, 600, 700].map((weight) => `@fontsource/ibm-plex-sans-kr/${weight}.css`);
const CODE = 'd2coding/d2coding-full.css';
// 화살표, 수학 기호, 상자 그리기, 도형
const SYMBOLS = [[0x2190, 0x22ff], [0x2500, 0x25ff]];
const ASCII = Array.from({ length: 95 }, (_, index) => String.fromCharCode(32 + index)).join('');

const landingSources = ['src/pages/index.astro', 'src/features/landing/samples.ts', 'src/features/landing/SampleRunner.astro'];
const landingText = (await Promise.all(landingSources.map((file) => readFile(resolve(site, file), 'utf8')))).join('') + ASCII;

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await writeLandingFonts();
await writeCodeFonts();

async function writeLandingFonts() {
    const rules = [];
    for (const css of [...BODY, CODE]) {
        const remaining = new Set(landingText);
        for (const face of await readFaces(css)) {
            const letters = [...remaining].filter((letter) => face.covers(letter.codePointAt(0)));
            // 통파일 글꼴은 굵기마다 모든 글자를 담으므로 굵기끼리 글자를 나눠 갖지 않는다.
            if (face.isPart) letters.forEach((letter) => remaining.delete(letter));
            if (letters.length > 0) rules.push(await writeSubset(`landing-${rules.length}`, face, letters));
        }
    }
    await writeFile(resolve(output, 'landing.css'), rules.join('\n'));
}

/** 본문 글꼴이 나눈 글자 묶음을 그대로 따른다. 거기 없는 기호는 묶음 하나에 모은다. */
async function writeCodeFonts() {
    const groups = (await readFaces(BODY[0])).map((part) => lettersIn(part.ranges));
    const grouped = new Set(groups.flat());
    groups.push(lettersIn(SYMBOLS).filter((letter) => !grouped.has(letter)));

    const rules = [];
    for (const face of await readFaces(CODE)) {
        for (const letters of groups) rules.push(await writeSubset(`code-${rules.length}`, face, letters));
    }
    await writeFile(resolve(output, 'code.css'), rules.join('\n'));
}

async function readFaces(css) {
    const cssPath = require.resolve(css);
    const blocks = (await readFile(cssPath, 'utf8')).match(/@font-face\s*{[^}]*}/g) ?? [];
    return Promise.all(
        blocks.map(async (block) => {
            const property = (key) => new RegExp(`${key}:\\s*([^;}]+)`).exec(block)?.[1].trim();
            const url = /url\(["']?([^"')]+\.woff2)["']?\)/.exec(block)[1];
            const ranges = parseRanges(property('unicode-range') ?? 'U+0-10FFFF');
            return {
                family: property('font-family'),
                weight: property('font-weight'),
                isPart: property('unicode-range') !== undefined,
                ranges,
                covers: (code) => ranges.some(([start, end]) => start <= code && code <= end),
                font: await readFile(resolve(dirname(cssPath), url)),
            };
        }),
    );
}

async function writeSubset(name, face, letters) {
    await writeFile(resolve(output, `${name}.woff2`), await subsetFont(face.font, letters.join(''), { targetFormat: 'woff2' }));
    return (
        `@font-face { font-family: ${face.family}; font-style: normal; font-display: swap; ` +
        `font-weight: ${face.weight}; src: url('./${name}.woff2') format('woff2'); unicode-range: ${unicodeRange(letters)}; }`
    );
}

/** 이어진 글자는 U+ac00-ac0f처럼 묶어 적는다. */
function unicodeRange(letters) {
    const codes = letters.map((letter) => letter.codePointAt(0)).sort((first, second) => first - second);
    const ranges = [];
    for (const code of codes) {
        const last = ranges.at(-1);
        if (last && code === last.end + 1) last.end = code;
        else ranges.push({ start: code, end: code });
    }
    return ranges.map(({ start, end }) => `U+${start.toString(16)}${end > start ? `-${end.toString(16)}` : ''}`).join(',');
}

function lettersIn(ranges) {
    return ranges.flatMap(([start, end]) => Array.from({ length: end - start + 1 }, (_, index) => String.fromCodePoint(start + index)));
}

function parseRanges(value) {
    return value.split(',').map((part) => {
        const [start, end = start] = part.trim().replace(/^U\+/i, '').split('-');
        return [parseInt(start.replaceAll('?', '0'), 16), parseInt(end.replaceAll('?', 'F'), 16)];
    });
}
