import { expect, test } from '@playwright/test';
import type { ElectronApplication, Page } from '@playwright/test';
import {
  completeSetupAndUnlock,
  launchApp,
  type LaunchedApp,
} from '../helpers/electronApp.js';

/**
 * Command palette e2e (desktop/CI only). Isolated profile with a seeded
 * Gmail account added through the UI.
 */
test.describe('Command palette', () => {
  let launched: LaunchedApp;
  let app: ElectronApplication;
  let page: Page;

  test.beforeAll(async () => {
    launched = await launchApp();
    app = launched.app;
    page = await completeSetupAndUnlock(app);
    await page.getByRole('button', { name: 'Add account' }).first().click();
    await page.getByLabel('Label').fill('Gmail');
    await page.getByLabel('URL').fill('mail.google.com');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByRole('article', { name: 'Gmail' })).toBeVisible();
  });

  test.afterAll(async () => {
    await app.close();
    launched.cleanup();
  });

  test('Ctrl+K opens, typing filters, Enter opens the account', async () => {
    await page.keyboard.press('Control+k');
    const palette = page.getByRole('dialog', { name: 'Command palette' });
    await expect(palette).toBeVisible();
    await palette.getByLabel('Command search').fill('gm');
    await expect(palette.getByText('Gmail')).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(palette).toBeHidden();
  });

  test('Esc closes the palette', async () => {
    await page.keyboard.press('Control+k');
    await expect(page.getByRole('dialog', { name: 'Command palette' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Command palette' })).toBeHidden();
  });
});
