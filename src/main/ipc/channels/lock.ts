import type { HandleFn } from '../handler.js';
import { registerStub } from '../handler.js';

/** TODO(Phases 16–17): master password, lock transitions, backoff, change. */
export function registerLockChannels(handle: HandleFn): void {
  registerStub(handle, 'lock:status');
  registerStub(handle, 'lock:setup');
  registerStub(handle, 'lock:unlock');
  registerStub(handle, 'lock:lock');
  registerStub(handle, 'lock:changePassword');
}
