import type { AccountsStore } from '../../accounts/store.js';
import type { Account } from '../../../shared/types.js';
import type { HandleFn } from '../handler.js';
import { registerStub } from '../handler.js';
import type { WindowRegistry } from '../../windows/registry.js';

/** Session channels (plan Phase 7): list, clear, close; health in Phase 15. */
export interface SessionsChannelDeps {
  registry: WindowRegistry;
  accounts: () => AccountsStore;
  clearSession: (account: Account) => Promise<void>;
  closeWindow: (id: string) => Promise<void>;
}

export function registerSessionsChannels(
  handle: HandleFn,
  deps: SessionsChannelDeps,
): void {
  registerStub(handle, 'sessions:status');
  registerStub(handle, 'sessions:checkNow');
  handle('sessions:clear', async ({ id }) => {
    const account = await deps.accounts().get(id);
    await deps.clearSession(account);
    await deps.accounts().update(id, { healthStatus: 'unknown' });
    return null;
  });
  handle('sessions:listOpen', () => deps.registry.list());
  handle('sessions:closeWindow', async ({ id }) => {
    await deps.closeWindow(id);
    return null;
  });
}
