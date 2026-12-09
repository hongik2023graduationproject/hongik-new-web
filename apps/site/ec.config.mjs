// @ts-check
import { defineEcConfig } from '@astrojs/starlight/expressive-code';
import fs from 'node:fs';

const grammar = JSON.parse(fs.readFileSync(new URL('./src/components/docs/hongik.tmLanguage.json', import.meta.url), 'utf-8'));

export default defineEcConfig({
  shiki: { langs: [{ ...grammar, name: 'hik', aliases: ['hongik', '홍익'] }] },
});
