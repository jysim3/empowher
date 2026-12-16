// @ts-nocheck -- local trial of live preview editing; the public site uses astro.config.mjs
import { defineConfig } from 'astro/config';
import tina from '@tinacms/astro/integration';
import { tinaAdminDevRedirect } from '@tinacms/astro/vite';

const previewRoutes = {
  name: 'preview-routes',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      injectRoute({ pattern: '/preview/events/[slug]', entrypoint: './tina/pages/event.astro', prerender: false });
      injectRoute({ pattern: '/preview/sponsors/[slug]', entrypoint: './tina/pages/sponsors.astro', prerender: false });
      injectRoute({ pattern: '/preview/magazine/[...slug]', entrypoint: './tina/pages/magazine.astro', prerender: false });
      injectRoute({ pattern: '/tina-island/[name]', entrypoint: './tina/pages/island.ts', prerender: false });
    },
  },
};
// The photo picker asks for /assets/…; the files live in src/assets.
const photos = {
  name: 'photos',
  configureServer(server) {
    server.middlewares.use((request, _response, next) => {
      if (request.url?.startsWith('/assets/')) request.url = `/src${request.url}`;
      next();
    });
  },
};

export default defineConfig({
  site: 'http://localhost:4321',
  integrations: [tina(), previewRoutes],
  vite: { plugins: [tinaAdminDevRedirect(), photos] },
});
