import { expect, test } from '@playwright/test';
import type { ElectronApplication, Page } from '@playwright/test';
import {
  completeSetupAndUnlock,
  launchApp,
  type LaunchedApp,
} from '../helpers/electronApp.js';

/**
 * Update controls e2e (desktop/CI only). The full mock-feed download
 * flow is covered at the service level; here we verify the Settings
 * surface exists and the check control is reachable. Integrity of
 * downloaded artifacts (SHA-512) is enforced by electron-updater.
 */
test.describe('Auto-update controls', () => {
  let launched: LaunchedApp;
  let app: ElectronApplication;
  let page: Page;

  test.beforeAll(async () => {
    launched = await launchApp();
    app = launched.app;
    page = await completeSetupAndUnlock(app);
  });

  test.afterAll(async () => {
    await app.close();
    launched.cleanup();
  });

  test('Settings shows the update channel and check control', async () => {
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await expect(page.getByText('Update channel')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Check for updates' })).toBeVisible();
  });
});
