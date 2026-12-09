import type { HandleFn } from '../handler.js';
import { registerStub } from '../handler.js';

/** TODO(Phases 26, 31): crash history, reopen last session, rollback, repair/reset. */
export function registerRecoveryChannels(handle: HandleFn): void {
  registerStub(handle, 'recovery:crashHistory');
  registerStub(handle, 'recovery:reopenLastSession');
  registerStub(handle, 'recovery:rollback');
  registerStub(handle, 'recovery:repairStore');
  registerStub(handle, 'recovery:resetStore');
}
