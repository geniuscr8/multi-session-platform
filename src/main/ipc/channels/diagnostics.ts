import type { HandleFn } from '../handler.js';
import { registerStub } from '../handler.js';

/** TODO(Phases 8, 29): partial snapshot in Phase 8, full page in Phase 29. */
export function registerDiagnosticsChannels(handle: HandleFn): void {
  registerStub(handle, 'diagnostics:snapshot');
}
