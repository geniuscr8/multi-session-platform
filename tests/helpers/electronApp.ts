import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { _electron as electron } from '@playwright/test';
import type { ElectronApplication, Page } from '@playwright/test';

/**
 * Desktop-only e2e harness: every suite gets an isolated user-data
 * profile (via MSP_USER_DATA_DIR) so suites cannot leak setup/lock
 * state into each other.
 */
export interface LaunchedApp {
  app: ElectronApplication;
  userDataDir: string;
  cleanup: () => void;
}

export async function launchApp(): Promise<LaunchedApp> {
  const userDataDir = mkdtempSync(join(tmpdir(), 'msp-e2e-'));
  const app = await electron.launch({
    args: ['.'],
    env: { ...process.env, MSP_USER_DATA_DIR: userDataDir },
  });
  return {
    app,
    userDataDir,
    cleanup: () => {
      try {
        rmSync(userDataDir, { recursive: true, force: true });
      } catch {
        // best effort
      }
    },
  };
}

export async function waitForWindow(
  app: ElectronApplication,
  match: string | RegExp,
  timeoutMs = 20_000,
): Promise<Page> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    for (const page of app.windows()) {
      const title = await page.title().catch(() => '');
      const matched = typeof match === 'string' ? title.includes(match) : match.test(title);
      if (matched) return page;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`window matching ${String(match)} not found`);
}

export const E2E_PASSWORD = 'correct-password-42';

/** From a fresh profile: complete setup, unlock, return the dashboard page. */
export async function completeSetupAndUnlock(app: ElectronApplication): Promise<Page> {
  const setup = await waitForWindow(app, 'Set up');
  await setup.getByLabel('Master password').fill(E2E_PASSWORD);
  await setup.getByLabel('Confirm password').fill(E2E_PASSWORD);
  await setup.getByRole('checkbox').check();
  await setup.getByRole('button', { name: 'Set password' }).click();

  const lock = await waitForWindow(app, 'Unlock');
  await lock.getByLabel('Master password').fill(E2E_PASSWORD);
  await lock.getByRole('button', { name: 'Unlock' }).click();

  return waitForWindow(app, /^Multi-Session Platform$/);
}
