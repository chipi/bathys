import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  outputDir: '../.build/stack-test/results',
  forbidOnly: true,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:18780' }
});
