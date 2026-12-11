import type { AuditLog } from '../../system/auditLog.js';
import type { HandleFn } from '../handler.js';
import { registerStub } from '../handler.js';

/** Audit listing (Phase 19); export/verify arrive in Phase 30. */
export function registerAuditChannels(
  handle: HandleFn,
  deps: { auditLog: AuditLog },
): void {
  handle('audit:list', (query) => deps.auditLog.list(query));
  // TODO(Phase 30): encrypted export and seq-gap verification.
  registerStub(handle, 'audit:export');
  registerStub(handle, 'audit:verify');
}
