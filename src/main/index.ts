import { join } from 'node:path';
import { createAccountsStore } from './accounts/store.js';
import { createGroupStore } from './accounts/groupStore.js';
import { createConfigStore } from './accounts/configStore.js';
import { RecoveryRegistry } from './accounts/recovery.js';
import { createAppAdapter } from './platform/app.js';
import { createClock } from './platform/clock.js';
import { createFileSystemAdapter } from './platform/fs.js';
import { createIpcMainAdapter } from './platform/ipc.js';
import { createRandomSource } from './platform/random.js';
import { createWindowFactory } from './platform/windowFactory.js';
import { noopAuditHook } from './ipc/handler.js';
import { registerIpcHandlers } from './ipc/index.js';
import { createLogger } from './system/logger.js';
import { createPaths } from './system/paths.js';
import type { WindowHandle } from './platform/types.js';

/**
 * Entry file (allowed to touch Electron wiring directly, plan §4.3).
 * Window creation goes through the platform WindowFactory (§4.1 settings).
 */
const appAdapter = createAppAdapter();
const windowFactory = createWindowFactory();

let dashboard: WindowHandle | null = null;

function createDashboardWindow(): void {
  if (dashboard !== null && !dashboard.isDestroyed()) {
    dashboard.focus();
    return;
  }
  dashboard = windowFactory.create({
    width: 1200,
    height: 800,
    title: 'Multi-Session Platform',
    preloadPath: join(__dirname, '../preload/index.js'),
  });
  dashboard.onClosed(() => {
    dashboard = null;
  });
  const devUrl = process.env['ELECTRON_RENDERER_URL'];
  if (devUrl !== undefined) {
    void dashboard.loadURL(devUrl);
  } else {
    void dashboard.loadFile(join(__dirname, '../renderer/index.html'));
  }
}

appAdapter.onWindowAllClosed(() => {
  // Cross-platform adaptation: macOS convention is to stay running until
  // Cmd+Q; Windows/Linux quit when the last window closes.
  if (process.platform !== 'darwin') {
    appAdapter.quit();
  }
});

appAdapter.onActivate(() => {
  createDashboardWindow();
});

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
  logger.info('app.start', 'Multi-Session Platform starting', {
    version: appAdapter.getVersion(),
  });

  const recovery = new RecoveryRegistry();
  const accounts = createAccountsStore({
    fs,
    clock,
    logger,
    recovery,
    paths,
    random: createRandomSource(),
  });
  const groups = createGroupStore({ fs, clock, logger, recovery, paths });
  const config = createConfigStore({ fs, clock, logger, recovery, paths });

  registerIpcHandlers({
    ipc: createIpcMainAdapter(),
    app: appAdapter,
    paths,
    accounts,
    groups,
    config,
    // TODO(Phase 19): replace with the encrypted audit log.
    audit: noopAuditHook,
  });

  createDashboardWindow();
});
