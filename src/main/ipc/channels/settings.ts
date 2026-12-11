import type { ConfigStore } from '../../accounts/configStore.js';
import type { AuditHook, HandleFn } from '../handler.js';

export interface SettingsChannelDeps {
  config: () => ConfigStore;
  audit: AuditHook;
}

export function registerSettingsChannels(handle: HandleFn, deps: SettingsChannelDeps): void {
  handle('settings:get', () => deps.config().get());
  handle('settings:set', async ({ patch }) => {
    const config = await deps.config().set(patch);
    // TODO(Phase 19): typed detail allowlist for settings.change.
    deps.audit.record('settings.change', null, { count: Object.keys(patch).length });
    return config;
  });
  handle('settings:reset', () => deps.config().reset());
}
