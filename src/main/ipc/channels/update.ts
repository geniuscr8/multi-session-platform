import type { HandleFn } from '../handler.js';
import { registerStub } from '../handler.js';

/** TODO(Phase 33): update status, check, install (with pre-update backup), skip. */
export function registerUpdateChannels(handle: HandleFn): void {
  registerStub(handle, 'update:status');
  registerStub(handle, 'update:check');
  registerStub(handle, 'update:install');
  registerStub(handle, 'update:skipVersion');
}
