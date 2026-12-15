import { expect, test } from '@playwright/test';
import type { ElectronApplication, Page } from '@playwright/test';
import {
  completeSetupAndUnlock,
  launchApp,
  waitForWindow,
  E2E_PASSWORD,
  type LaunchedApp,
} from '../helpers/electronApp.js';

/**
 * Setup/lock flow e2e (desktop/CI only). Isolated profile per suite.
 */
test.describe('Setup and lock flow', () => {
  let launched: LaunchedApp;
  let app: ElectronApplication;
  let page: Page;

  test.beforeAll(async () => {
    launched = await launchApp();
    app = launched.app;
    page = await app.firstWindow();
  });

  test.afterAll(async () => {
    await app.close();
    launched.cleanup();
  });

  test('first run shows setup with policy checklist', async () => {
    await expect(page.getByRole('heading', { name: 'Set your master password' })).toBeVisible();
    await expect(page.getByText(/There is no password recovery|no password recovery/).first()).toBeVisible();
  });

  test('setup then unlock reaches the dashboard', async () => {
    await page.getByLabel('Master password').fill(E2E_PASSWORD);
    await page.getByLabel('Confirm password').fill(E2E_PASSWORD);
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Set password' }).click();

    const lockPage = await waitForWindow(app, 'Unlock');
    await expect(lockPage.getByRole('heading', { name: /Unlock/ })).toBeVisible();
    await lockPage.getByLabel('Master password').fill(E2E_PASSWORD);
    await lockPage.getByRole('button', { name: 'Unlock' }).click();

    const dashboard = await waitForWindow(app, /^Multi-Session Platform$/);
    await expect(
      dashboard.getByRole('heading', { name: 'Multi-Session Platform' }),
    ).toBeVisible();
  });

  test('wrong password shows an error and stays locked', async () => {
    const dashboard = await waitForWindow(app, /^Multi-Session Platform$/);
    await dashboard.evaluate(async () => {
      const w = window as unknown as {
        api: { lock: { lock: () => Promise<unknown> } };
      };
      await w.api.lock.lock();
    });
    const lockPage = await waitForWindow(app, 'Unlock', 15_000);
    await lockPage.getByLabel('Master password').fill('wrong-password-1');
    await lockPage.getByRole('button', { name: 'Unlock' }).click();
    await expect(lockPage.getByRole('alert')).toBeVisible({ timeout: 10_000 });
  });
});
