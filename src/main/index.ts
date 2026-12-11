import { join } from 'node:path';
import {
  StoreSetHolder,
  createStoreSet,
  recreateEncryptedStores,
} from './accounts/storeSet.js';
import { defaultConfig } from '../shared/types.js';
import { RecoveryRegistry } from './accounts/recovery.js';
import { createAppAdapter } from './platform/app.js';
import { createClock } from './platform/clock.js';
import { createFileSystemAdapter } from './platform/fs.js';
import { createIpcMainAdapter } from './platform/ipc.js';
import { createRandomSource } from './platform/random.js';
import { createSessionAdapter } from './platform/session.js';
import { createShellAdapter } from './platform/shell.js';
import { createWindowFactory } from './platform/windowFactory.js';
import { noopAuditHook } from './ipc/handler.js';
import { registerIpcHandlers } from './ipc/index.js';
import { createArgon2idKdf } from './security/argon2kdf.js';
import { KeyCache } from './security/keyCache.js';
import { LockStateMachine } from './security/lockState.js';
import { createLockService } from './security/lockService.js';
import { recoverInterruptedPasswordChange } from './security/masterKeyHeader.js';
import { clearSession, closeAccountWindow, removeAccount } from './sessions/cleanup.js';
import { createLogger } from './system/logger.js';
import { createPerf } from './system/perf.js';
import { createPaths } from './system/paths.js';
import { openAccountWindow } from './windows/account.js';
import { createDashboardWindow, isDashboardUrl } from './windows/dashboard.js';
import { applySessionPolicy } from './windows/policies.js';
import { WindowRegistry } from './windows/registry.js';
import type { WindowHandle } from './platform/types.js';

/**
 * Entry file (allowed to touch Electron wiring directly, plan §4.3).
 */
const appAdapter = createAppAdapter();
const windowFactory = createWindowFactory();

let dashboard: WindowHandle | null = null;
let dashboardDeps: { devUrl?: string; loadFile: string } | null = null;

function createDashboard(): void {
  if (dashboard !== null && !dashboard.isDestroyed()) {
    dashboard.focus();
    return;
  }
  if (dashboardDeps === null) return;
  dashboard = createDashboardWindow({
    windowFactory,
    preloadPath: join(__dirname, '../preload/index.js'),
    ...(dashboardDeps.devUrl !== undefined ? { devUrl: dashboardDeps.devUrl } : {}),
    loadFile: dashboardDeps.loadFile,
    logger: activeLogger,
    shell: createShellAdapter(),
  });
  dashboard.onClosed(() => {
    dashboard = null;
  });
}

appAdapter.onWindowAllClosed(() => {
  // Cross-platform adaptation: macOS convention is to stay running until
  // Cmd+Q; Windows/Linux quit when the last window closes.
  if (process.platform !== 'darwin') {
    appAdapter.quit();
  }
});

appAdapter.onActivate(() => {
  createDashboard();
});

// Replaced in the ready handler; declared for closures that run later.
let activeLogger: ReturnType<typeof createLogger> = {
  debug: () => undefined,
  info: () => undefined,
  warn: () => undefined,
  error: () => undefined,
  flush: () => Promise.resolve(),
};

void appAdapter.whenReady().then(async () => {
  const paths = createPaths(appAdapter.getUserDataPath());
  const fs = createFileSystemAdapter();
  const clock = createClock();
  await fs.mkdir(paths.dataDir);
  const logger = createLogger({
    fs,
    clock,
    logsDir: paths.logsDir,
    userDataDir: paths.dataDir,
    homeDir: process.env['HOME'] ?? process.env['USERPROFILE'] ?? '',
    includeDebug: !appAdapter.isPackaged(),
  });
  activeLogger = logger;
  logger.info('app.start', 'Multi-Session Platform starting', {
    version: appAdapter.getVersion(),
  });

  const recovery = new RecoveryRegistry();
  const interrupted = await recoverInterruptedPasswordChange({ fs, paths });
  if (interrupted !== 'none') {
    logger.warn('app.start', 'recovered interrupted password change', {
      result: interrupted,
    });
  }
  const registry = new WindowRegistry();
  const keyCache = new KeyCache();
  const lockState = new LockStateMachine({
    keyCache,
    clock,
    onLock: () => registry.closeAll(),
  });
  const configuredAtBoot = await fs.exists(paths.masterKeyHeaderFile);
  if (configuredAtBoot) lockState.markConfigured();
  const guardLocked = () => lockState.isConfigured() && !lockState.isUnlocked();
  const storeSetDeps = {
    fs,
    clock,
    logger,
    recovery,
    paths,
    random: createRandomSource(),
    guardLocked,
  };
  const holder = new StoreSetHolder(createStoreSet(storeSetDeps, null));
  let config = configuredAtBoot ? defaultConfig() : await holder.config.get();
  const lock = createLockService({
    fs,
    random: createRandomSource(),
    kdf: createArgon2idKdf(),
    clock,
    paths,
    lockState,
    keyCache,
    recovery,
    audit: noopAuditHook,
    onUnlocked: async (ark) => {
      await recreateEncryptedStores(holder, storeSetDeps, ark);
      config = await holder.config.get();
    },
  });
  const shell = createShellAdapter();
  const sessionPort = createSessionAdapter();
  const startedAtMs = clock.monotonicMs();
  const perf = createPerf({ app: appAdapter, clock });
  perf.markReady();
  const cleanupDeps = {
    registry,
    sessionPort,
    fs,
    logger,
    audit: noopAuditHook,
    paths,
  };
  const devUrl = process.env['ELECTRON_RENDERER_URL'];
  const loadFile = join(__dirname, '../renderer/index.html');
  dashboardDeps = { ...(devUrl !== undefined ? { devUrl } : {}), loadFile };

  // Every partition gets its policy before any content loads (SEC-11).
  const policyDeps = {
    logger,
    shell,
    allowExternalBrowserForPopups: config.allowExternalBrowserForPopups,
    isDashboardUrl: (url: string) => isDashboardUrl(url, devUrl),
    openPopup: () => false,
  };
  appAdapter.onSessionCreated((session) => {
    applySessionPolicy(session, policyDeps);
  });

  registerIpcHandlers({
    ipc: createIpcMainAdapter(),
    app: appAdapter,
    paths,
    accounts: () => holder.accounts,
    groups: () => holder.groups,
    config: () => holder.config,
    registry,
    openAccount: (account) =>
      openAccountWindow(account, {
        windowFactory,
        registry,
        logger,
        shell,
        config,
        onOpened: (id) => {
          void holder.accounts.update(id, { lastOpenedAt: clock.nowIso() });
        },
      }),
    removeAccount: (account, removePartition) =>
      removeAccount(account, removePartition, {
        ...cleanupDeps,
        removeFromStore: (id) => holder.accounts.remove(id),
      }),
    clearSession: (account) => clearSession(account, cleanupDeps),
    closeWindow: (id) => closeAccountWindow(id, cleanupDeps),
    perf,
    recovery,
    startedAtMs,
    clock,
    lock,
    // TODO(Phase 19): replace with the encrypted audit log.
    audit: noopAuditHook,
  });

  createDashboard();
});
