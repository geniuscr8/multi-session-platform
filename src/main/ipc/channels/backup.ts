import type { HandleFn } from '../handler.js';
import { registerStub } from '../handler.js';

/** TODO(Phases 24–25): backup create/list/verify/restore/delete. */
export function registerBackupChannels(handle: HandleFn): void {
  registerStub(handle, 'backup:list');
  registerStub(handle, 'backup:create');
  registerStub(handle, 'backup:verify');
  registerStub(handle, 'backup:restore');
  registerStub(handle, 'backup:delete');
}
