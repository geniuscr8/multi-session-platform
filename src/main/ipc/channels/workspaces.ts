import type { HandleFn } from '../handler.js';
import { registerStub } from '../handler.js';

/** TODO(Phase 21): workspace capture, open, update, remove. */
export function registerWorkspacesChannels(handle: HandleFn): void {
  registerStub(handle, 'workspaces:list');
  registerStub(handle, 'workspaces:save');
  registerStub(handle, 'workspaces:open');
  registerStub(handle, 'workspaces:update');
  registerStub(handle, 'workspaces:remove');
}
