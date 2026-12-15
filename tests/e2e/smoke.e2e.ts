import { expect, test } from '@playwright/test';
import type { ElectronApplication, Page } from '@playwright/test';
import { launchApp, type LaunchedApp } from '../helpers/electronApp.js';

/**
 * Phase 2 smoke e2e (desktop/CI only). Fresh profile: the first window
 * is the Phase 16 setup screen, whose preload surface is the contract.
 */
test.describe('Phase 2 smoke', () => {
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

  test('window opens titled for setup on a fresh profile', async () => {
    await expect(page).toHaveTitle('Set up Multi-Session Platform');
    await expect(
      page.getByRole('heading', { name: 'Set your master password' }),
    ).toBeVisible();
  });

  test('window.api keys match the contract and require is undefined', async () => {
    const result = await page.evaluate(() => {
      const g = globalThis as unknown as {
        window: Record<string, unknown>;
        require?: unknown;
        process?: unknown;
      };
      const api = g.window['api'] as Record<string, unknown> | undefined;
      return {
        apiKeys: api !== undefined ? Object.keys(api) : [],
        hasRequire: typeof g.require,
        hasProcess: typeof g.process,
      };
    });
    expect(result.apiKeys).toEqual([
      'app',
      'accounts',
      'sessions',
      'lock',
      'groups',
      'settings',
      'workspaces',
      'templates',
      'backup',
      'recovery',
      'integrity',
      'update',
      'diagnostics',
      'audit',
      'notifications',
    ]);
    expect(result.hasRequire).toBe('undefined');
    expect(result.hasProcess).toBe('undefined');
  });

  test('app:getVersion returns version/electron/node', async () => {
    const result = await page.evaluate(async () => {
      const g = globalThis as unknown as {
        window: { api: { app: { getVersion: () => Promise<unknown> } } };
      };
      return g.window.api.app.getVersion();
    });
    expect(result).toMatchObject({ ok: true });
  });
});
