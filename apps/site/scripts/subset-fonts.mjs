// 소개 페이지 글꼴. 글이 고정돼 있어 쓰는 글자만 담는다. 묶음째 받으면 한글이 여러 묶음에 흩어져 있어 훨씬 크다.
// 문서와 플레이그라운드는 어떤 글자가 나올지 몰라 pretendard가 나눠 둔 묶음을 그대로 쓴다.
//
// Pretendard는 이름을 예약한 글꼴이라(OFL), 고친 판에는 다른 이름(Hongik Sans)을 붙인다.
// 결과는 src/styles/fonts/에 두고 커밋하지 않는다. dev와 build가 먼저 실행한다.
import { createRequire } from 'node:module';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

const require = createRequire(import.meta.url);
const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(site, 'src/styles/fonts');

const FONT = 'pretendard/dist/web/variable/woff2/PretendardVariable.woff2';
const SOURCES = ['src/pages/index.astro', 'src/features/landing/samples.ts', 'src/features/landing/SampleRunner.astro'];
const WEIGHTS = { min: 400, max: 600 };
const ASCII = Array.from({ length: 95 }, (_, index) => String.fromCharCode(32 + index)).join('');

const text = (await Promise.all(SOURCES.map((file) => readFile(resolve(site, file), 'utf8')))).join('') + ASCII;
const font = await subsetFont(await readFile(require.resolve(FONT)), text, { targetFormat: 'woff2', variationAxes: { wght: WEIGHTS } });

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await writeFile(resolve(output, 'landing.woff2'), font);
await writeFile(
    resolve(output, 'landing.css'),
    `@font-face { font-family: 'Hongik Sans'; font-style: normal; font-display: swap; font-weight: ${WEIGHTS.min} ${WEIGHTS.max}; src: url('./landing.woff2') format('woff2'); }\n`,
);
