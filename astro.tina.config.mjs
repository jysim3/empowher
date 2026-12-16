// @ts-nocheck -- local trial of live preview editing; the public site uses astro.config.mjs
import { readdirSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import tina from '@tinacms/astro/integration';
import { tinaAdminDevRedirect } from '@tinacms/astro/vite';

const previewRoutes = {
  name: 'preview-routes',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      injectRoute({ pattern: '/preview/events/[slug]', entrypoint: './tina/pages/event.astro', prerender: false });
      injectRoute({ pattern: '/preview/[collection]/[...slug]', entrypoint: './tina/pages/preview.astro', prerender: false });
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

// Clicking through the site inside the editor should land on the version that can be edited.
const pages = new Set(readdirSync('src/content/pages').map(name => name.replace(/\.md$/, '')));
const details = { events: 'events', programs: 'programs', blog: 'posts', women: 'members' };
const editablePages = {
  name: 'editable-pages',
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      const path = request.url?.split('?')[0].replace(/\/?$/, '/') ?? '';
      const [, section, slug] = path.split('/');
      const page = section === 'sponsors' ? 'sponsors-intro' : section;
      const target = path === '/' ? '/preview/home/home/'
        : path === `/${section}/` && pages.has(page) && !section.endsWith('-intro') ? `/preview/pages/${page}/`
        : path === `/${section}/${slug}/` && Object.hasOwn(details, section) && slug !== 'category'
          ? `/preview/${details[section]}/${slug}/` : undefined;
      if (!target) return next();
      response.writeHead(302, { Location: target }).end();
    });
  },
};

export default defineConfig({
  site: 'http://localhost:4321',
  integrations: [tina(), previewRoutes],
  vite: { plugins: [tinaAdminDevRedirect(), photos, editablePages] },
});
