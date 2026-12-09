import type { AppPort } from '../../platform/types.js';
import type { AppPaths } from '../../system/paths.js';
import type { HandleFn } from '../handler.js';
import { registerStub } from '../handler.js';

export interface AppChannelDeps {
  app: AppPort;
  paths: AppPaths;
}

export function registerAppChannels(handle: HandleFn, deps: AppChannelDeps): void {
  handle('app:getVersion', () => ({
    version: deps.app.getVersion(),
    electron: process.versions.electron ?? '',
    node: process.versions.node ?? '',
  }));
  handle('app:getPaths', () => ({
    dataDir: deps.paths.dataDir,
    logsDir: deps.paths.logsDir,
    backupsDir: deps.paths.backupsDir,
  }));
  handle('app:quit', () => {
    deps.app.quit();
    return null;
  });
  // TODO(Phase 20): wipe-all-data with typed confirmation + second dialog.
  registerStub(handle, 'app:wipeAll');
}
