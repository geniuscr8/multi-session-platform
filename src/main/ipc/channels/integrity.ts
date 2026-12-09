import type { HandleFn } from '../handler.js';
import { registerStub } from '../handler.js';

/** TODO(Phase 28): integrity run, guarded orphan cleanup, cached report. */
export function registerIntegrityChannels(handle: HandleFn): void {
  registerStub(handle, 'integrity:run');
  registerStub(handle, 'integrity:cleanOrphans');
  registerStub(handle, 'integrity:report');
}
