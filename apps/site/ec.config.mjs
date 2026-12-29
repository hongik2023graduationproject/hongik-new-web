// @ts-check
import { defineEcConfig, ExpressiveCodeTheme } from '@astrojs/starlight/expressive-code';
import fs from 'node:fs';
import { openInPlayground } from './src/features/docs-examples/open-in-playground.ts';
import { darkPalette, lightPalette } from './src/lib/code-palette.ts';

const grammar = JSON.parse(fs.readFileSync(new URL('./src/components/docs/hongik.tmLanguage.json', import.meta.url), 'utf-8'));

/** @param {string} name @param {import('./src/lib/code-palette').CodePalette} palette */
function themeOf(name, palette) {
  /** @param {string[]} scope @param {string} foreground */
  const token = (scope, foreground) => ({ scope, settings: { foreground } });
  return new ExpressiveCodeTheme({
    name,
    type: palette.dark ? 'dark' : 'light',
    colors: { 'editor.background': palette.paper, 'editor.foreground': palette.text },
    settings: [
      token(['keyword', 'storage', 'variable.language'], palette.ink),
      token(['keyword.operator', 'punctuation'], palette.text),
      token(['support.function', 'entity.name.function'], palette.function),
      token(['string', 'punctuation.definition.string'], palette.string),
      token(['constant'], palette.number),
      token(['comment'], palette.comment),
    ],
  });
}

export default defineEcConfig({
  plugins: [openInPlayground],
  shiki: { langs: [{ ...grammar, name: 'hik', aliases: ['hongik', '홍익'] }] },
  themes: [themeOf('hongik-dark', darkPalette), themeOf('hongik-light', lightPalette)],
  useStarlightUiThemeColors: false,
  // 스타일 링크는 첫 코드 블록 안에 놓인다. 그 블록이 실행 예제면 하이드레이션이 링크를 다시 만들어 코드가 잠깐 맨몸으로 보인다.
  emitExternalStylesheet: false,
  styleOverrides: { borderRadius: '10px', codeFontSize: '0.9375rem', codeLineHeight: '1.75', codePaddingInline: '1.5rem', codePaddingBlock: '1.25rem', codeBackground: 'var(--hik-code-bg)', borderColor: 'var(--line)', frames: { shadowColor: 'transparent' } },
});
