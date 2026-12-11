import type { Account, Config } from '../../shared/types.js';
import type { ShellPort, WindowFactoryPort, WindowHandle } from '../platform/types.js';
import type { Logger } from '../system/logger.js';
import { resolveUserAgent } from '../features/userAgent.js';
import { derivePartition } from '../sessions/partitions.js';
import { applyContentsPolicy, type PolicyDeps } from './policies.js';
import type { WindowRegistry } from './registry.js';

/**
 * Account windows (plan Phase 6): one isolated persist: partition per
 * account, no preload, no IPC, policies applied before load.
 */
export interface AccountWindowDeps {
  windowFactory: WindowFactoryPort;
  registry: WindowRegistry;
  logger: Logger;
  shell: ShellPort;
  config: Config;
  onOpened?: (accountId: string) => void;
  /** Fires only when a new window is created (not on focus). */
  onNewWindow?: (account: Account) => void;
}

export function openAccountWindow(account: Account, deps: AccountWindowDeps): string {
  const existing = deps.registry.get(account.id);
  if (existing !== undefined && !existing.isDestroyed()) {
    existing.focus();
    return account.id;
  }

  const partition = derivePartition(account.partitionKey);
  const popups = new Set<WindowHandle>();

  const policyDeps: PolicyDeps = {
    logger: deps.logger,
    shell: deps.shell,
    allowExternalBrowserForPopups: deps.config.allowExternalBrowserForPopups,
    isDashboardUrl: () => false,
    openPopup: (url) => {
      const popup = deps.windowFactory.create({
        width: 1000,
        height: 700,
        title: account.label,
        partition,
      });
      popups.add(popup);
      popup.onClosed(() => popups.delete(popup));
      applyContentsPolicy(popup.contents, 'account', policyDeps);
      void popup.loadURL(url).catch(() => {
        deps.logger.warn('account.popup', 'popup load failed');
      });
      return true;
    },
  };

  const win = deps.windowFactory.create({
    width: account.windowState?.width ?? 1200,
    height: account.windowState?.height ?? 820,
    title: account.label,
    partition,
  });
  win.contents.setUserAgent(resolveUserAgent(account, deps.config));
  applyContentsPolicy(win.contents, 'account', policyDeps);
  deps.registry.set(account.id, win);

  void win.loadURL(account.url).catch(() => {
    deps.logger.error('account.window', 'load failed', { code: 'SESSION_WINDOW_FAILED' });
  });
  deps.onOpened?.(account.id);
  deps.onNewWindow?.(account);
  return account.id;
}
