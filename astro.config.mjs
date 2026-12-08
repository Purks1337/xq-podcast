import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

// На боевом домене hvalite-quality.ru базовый путь корневой ('/')
// При необходимости переопределяется через переменную окружения ASTRO_BASE
const base = process.env.ASTRO_BASE !== undefined
  ? process.env.ASTRO_BASE
  : '/';

const site = process.env.ASTRO_SITE || 'https://hvalite-quality.ru';

// https://astro.build/config
export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  build: {
    inlineStylesheets: 'always',
  },
  adapter: node({
    mode: 'standalone',
  }),
});

