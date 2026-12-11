import { createAccountsStore } from '../../src/main/accounts/store.js';
import { createGroupStore } from '../../src/main/accounts/groupStore.js';
import { createConfigStore } from '../../src/main/accounts/configStore.js';
import { registerIpcHandlers } from '../../src/main/ipc/index.js';
import { WindowRegistry } from '../../src/main/windows/registry.js';
import { clearSession, closeAccountWindow, removeAccount } from '../../src/main/sessions/cleanup.js';
import { createPerf } from '../../src/main/system/perf.js';
import { FakeSession } from './fakes.js';
import type { AuditHook } from '../../src/main/ipc/handler.js';
import type { IpcMainPort } from '../../src/main/platform/types.js';
import type { ChannelId, ResponseMap } from '../../src/shared/ipc-contract.js';
import type { IpcResult } from '../../src/shared/types.js';
import { FakeApp, FakeKdf } from './fakes.js';
import { KeyCache } from '../../src/main/security/keyCache.js';
import { LockStateMachine } from '../../src/main/security/lockState.js';
import { createLockService } from '../../src/main/security/lockService.js';
import { makeStorageContext } from './storage.js';

/** In-memory ipcMain capturing registered handlers. */
export class FakeIpcMain implements IpcMainPort {
  readonly handlers = new Map<
    string,
    (event: unknown, payload: unknown) => Promise<unknown>
  >();

  handle(
    channel: string,
    listener: (event: unknown, payload: unknown) => Promise<unknown>,
  ): void {
    this.handlers.set(channel, listener);
  }

  async invoke<C extends ChannelId>(
    channel: C,
    payload: unknown,
  ): Promise<IpcResult<ResponseMap[C]>> {
    const handler = this.handlers.get(channel);
    if (handler === undefined) throw new Error(`no handler registered for ${channel}`);
    return (await handler(undefined, payload)) as IpcResult<ResponseMap[C]>;
  }
}

export interface AuditCall {
  type: string;
  subjectId: string | null;
  detail: Record<string, string | number | boolean>;
}

export class RecordingAudit implements AuditHook {
  readonly calls: AuditCall[] = [];
  record(
    type: string,
    subjectId: string | null,
    detail: Record<string, string | number | boolean>,
  ): void {
    this.calls.push({ type, subjectId, detail });
  }
}

/** Full IPC stack over fake platform ports (Phase 4 integration tests). */
export function makeIpcHarness() {
  const ctx = makeStorageContext();
  const app = new FakeApp();
  const accounts = createAccountsStore({
    fs: ctx.fs,
    clock: ctx.clock,
    logger: ctx.logger,
    recovery: ctx.recovery,
    paths: ctx.paths,
    random: ctx.random,
  });
  const groups = createGroupStore({
    fs: ctx.fs,
    clock: ctx.clock,
    logger: ctx.logger,
    recovery: ctx.recovery,
    paths: ctx.paths,
  });
  const config = createConfigStore({
    fs: ctx.fs,
    clock: ctx.clock,
    logger: ctx.logger,
    recovery: ctx.recovery,
    paths: ctx.paths,
  });
  const audit = new RecordingAudit();
  const ipc = new FakeIpcMain();
  const registry = new WindowRegistry();
  const sessionPort = new FakeSession();
  const perf = createPerf({ app, clock: ctx.clock });
  perf.markReady();
  const keyCache = new KeyCache();
  const lockState = new LockStateMachine({ keyCache, clock: ctx.clock });
  const lock = createLockService({
    fs: ctx.fs,
    random: ctx.random,
    kdf: new FakeKdf(),
    clock: ctx.clock,
    paths: ctx.paths,
    lockState,
    keyCache,
    recovery: ctx.recovery,
    audit,
  });
  const openedAccountIds: string[] = [];
  const cleanupDeps = {
    registry,
    sessionPort,
    fs: ctx.fs,
    logger: ctx.logger,
    audit,
    paths: ctx.paths,
    sleep: () => Promise.resolve(),
  };
  registerIpcHandlers({
    ipc,
    app,
    paths: ctx.paths,
    accounts,
    groups,
    config,
    registry,
    openAccount: (account) => {
      openedAccountIds.push(account.id);
      return account.id;
    },
    removeAccount: (account, removePartition) =>
      removeAccount(account, removePartition, {
        ...cleanupDeps,
        removeFromStore: (id) => accounts.remove(id),
      }),
    clearSession: (account) => clearSession(account, cleanupDeps),
    closeWindow: (id) => closeAccountWindow(id, cleanupDeps),
    perf,
    recovery: ctx.recovery,
    startedAtMs: 0,
    lock,
    clock: ctx.clock,
    audit,
  });
  return { ipc, app, audit, ctx, accounts, groups, config, registry, openedAccountIds, sessionPort, lock, keyCache, lockState };
}
