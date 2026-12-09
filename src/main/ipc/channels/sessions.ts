import type { HandleFn } from '../handler.js';
import { registerStub } from '../handler.js';
import type { WindowRegistry } from '../../windows/registry.js';

/** TODO(Phases 7, 15): session clear and health checks; list is live. */
export function registerSessionsChannels(
  handle: HandleFn,
  deps: { registry: WindowRegistry },
): void {
  registerStub(handle, 'sessions:status');
  registerStub(handle, 'sessions:checkNow');
  registerStub(handle, 'sessions:clear');
  handle('sessions:listOpen', () => deps.registry.list());
  registerStub(handle, 'sessions:closeWindow');
}
