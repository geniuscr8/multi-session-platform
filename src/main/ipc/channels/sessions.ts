import type { HandleFn } from '../handler.js';
import { registerStub } from '../handler.js';

/** TODO(Phases 6, 7, 15): window lifecycle, session clear, health checks. */
export function registerSessionsChannels(handle: HandleFn): void {
  registerStub(handle, 'sessions:status');
  registerStub(handle, 'sessions:checkNow');
  registerStub(handle, 'sessions:clear');
  registerStub(handle, 'sessions:listOpen');
  registerStub(handle, 'sessions:closeWindow');
}
