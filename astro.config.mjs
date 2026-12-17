import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://whynbnb.github.io/llm_timeline',
  output: 'static',
  build: {
    // 内联全部 CSS，使 dist/index.html 可以通过 file:// 直接双击打开
    inlineStylesheets: 'always',
  },
  i18n: {
    defaultLocale: 'zh',
    locales: ['zh', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
});
