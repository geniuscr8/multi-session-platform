import type { HandleFn } from '../handler.js';
import { registerStub } from '../handler.js';

/** TODO(Phase 22): template CRUD and apply. */
export function registerTemplatesChannels(handle: HandleFn): void {
  registerStub(handle, 'templates:list');
  registerStub(handle, 'templates:add');
  registerStub(handle, 'templates:update');
  registerStub(handle, 'templates:remove');
  registerStub(handle, 'templates:apply');
}
