import type { AccountsStore } from '../../accounts/store.js';
import type { GroupStore } from '../../accounts/groupStore.js';
import type { RecoveryRegistry } from '../../accounts/recovery.js';
import type { AppPort, ClockPort } from '../../platform/types.js';
import type { Perf } from '../../system/perf.js';
import type { WindowRegistry } from '../../windows/registry.js';
import type { HandleFn } from '../handler.js';

/** Partial diagnostics (plan Phase 8); full page in Phase 29. */
export interface DiagnosticsChannelDeps {
  app: AppPort;
  perf: Perf;
  registry: WindowRegistry;
  accounts: () => AccountsStore;
  groups: () => GroupStore;
  recovery: RecoveryRegistry;
  clock: ClockPort;
  startedAtMs: number;
}

export function registerDiagnosticsChannels(
  handle: HandleFn,
  deps: DiagnosticsChannelDeps,
): void {
  handle('diagnostics:snapshot', async () => {
    const memory = deps.perf.measureMemory();
    const recoveryRequired = deps.recovery.isRequired();
    return {
      version: deps.app.getVersion(),
      uptimeSeconds: Math.max(
        0,
        Math.round((deps.clock.monotonicMs() - deps.startedAtMs) / 1000),
      ),
      memoryTotalMb: memory.totalMb,
      memoryByType: memory.byType,
      openSessions: deps.registry.size(),
      accountsCount: (await deps.accounts().list()).length,
      groupsCount: (await deps.groups().list()).length,
      recoveryRequired,
      warnings: recoveryRequired ? ['RECOVERY_REQUIRED'] : [],
    };
  });
}
