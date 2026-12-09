import type { HandleFn } from '../handler.js';
import { registerStub } from '../handler.js';

/** TODO(Phases 19, 30): audit listing, encrypted export, gap verification. */
export function registerAuditChannels(handle: HandleFn): void {
  registerStub(handle, 'audit:list');
  registerStub(handle, 'audit:export');
  registerStub(handle, 'audit:verify');
}
