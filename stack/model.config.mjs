// The model spec alone, against the site as built, with no database, server or container:
//   make web-check && npx playwright test -c stack/model.config.mjs
// With BATHYS_CONTENT_DIR and BATHYS_PICTURES_DIR naming a content checkout, both work on it.
import { fileURLToPath } from 'node:url';
import { defineConfig } from '@playwright/test';
import { reportRoots } from '../web/scripts/roots.mjs';

reportRoots();

const address = 'http://127.0.0.1:18790';

export default defineConfig({
  testDir: './tests',
  testMatch: 'model.spec.mjs',
  outputDir: '../.build/stack-test/model-results',
  forbidOnly: true,
  reporter: 'list',
  use: { baseURL: address },
  webServer: {
    command: 'node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 18790 --strictPort',
    cwd: fileURLToPath(new URL('../web', import.meta.url)),
    url: address,
    reuseExistingServer: false
  }
});
