import type { AccountsStore } from '../../accounts/store.js';
import type { AuditHook, HandleFn } from '../handler.js';
import { registerStub } from '../handler.js';

export interface AccountsChannelDeps {
  accounts: AccountsStore;
  audit: AuditHook;
}

export function registerAccountsChannels(
  handle: HandleFn,
  deps: AccountsChannelDeps,
): void {
  handle('accounts:list', () => deps.accounts.list());
  handle('accounts:get', ({ id }) => deps.accounts.get(id));
  handle('accounts:add', async (input) => {
    const account = await deps.accounts.add(input);
    deps.audit.record('account.add', account.id, {});
    return account;
  });
  handle('accounts:update', ({ id, patch }) => deps.accounts.update(id, patch));
  handle('accounts:remove', async ({ id }) => {
    // TODO(Phase 7): close the window and optionally delete the partition.
    await deps.accounts.remove(id);
    deps.audit.record('account.remove', id, {});
    return null;
  });
  handle('accounts:reorder', async ({ ids }) => {
    await deps.accounts.reorder(ids);
    return null;
  });
  // TODO(Phase 6): open/focus the isolated account window.
  registerStub(handle, 'accounts:open');
}
