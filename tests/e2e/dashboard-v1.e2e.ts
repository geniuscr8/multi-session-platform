import { expect, test } from '@playwright/test';
import type { ElectronApplication, Page } from '@playwright/test';
import {
  completeSetupAndUnlock,
  launchApp,
  type LaunchedApp,
} from '../helpers/electronApp.js';

/**
 * Dashboard v1+ e2e (desktop/CI only). Isolated profile; setup completed
 * in beforeAll so the dashboard is reachable.
 */
test.describe('Dashboard', () => {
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

  test('empty state is visible on first launch', async () => {
    await expect(page.getByRole('heading', { name: 'No accounts yet' })).toBeVisible();
  });

  test('adds an account', async () => {
    await page.getByRole('button', { name: 'Add account' }).first().click();
    await page.getByLabel('Label').fill('Gmail Personal');
    await page.getByLabel('URL').fill('mail.google.com');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByRole('article', { name: 'Gmail Personal' })).toBeVisible();
    await expect(page.getByRole('status')).toHaveText('Account added.');
  });

  test('invalid add keeps the modal open with an inline error', async () => {
    await page.keyboard.press('Control+n');
    await page.getByLabel('Label').fill('');
    await page.getByLabel('URL').fill('x');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.getByRole('dialog', { name: 'Add account' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Add account' })).toBeHidden();
  });

  test('Ctrl+N opens and Esc closes the modal', async () => {
    await page.keyboard.press('Control+n');
    await expect(page.getByRole('dialog', { name: 'Add account' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Add account' })).toBeHidden();
  });
});
