import { reportRoots } from '../web/scripts/roots.mjs';
import { defineConfig } from '@playwright/test';

reportRoots();

export default defineConfig({
  testDir: './tests',
  outputDir: '../.build/stack-test/results',
  forbidOnly: true,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:18780' }
});
