import { readFileSync } from 'node:fs';
import { cloudflareTest } from '@cloudflare/vitest-pool-workers';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    // Mirror Wrangler's Data imports in Vite's test module runner.
    {
      name: 'worker-png-data',
      enforce: 'pre',
      load(id) {
        if (id.endsWith('.png')) {
          return `export default Uint8Array.from(${JSON.stringify([...readFileSync(id)])}).buffer;`;
        }
      },
    },
    cloudflareTest({
      miniflare: { kvNamespaces: ['CARDS'] },
    }),
  ],
});
