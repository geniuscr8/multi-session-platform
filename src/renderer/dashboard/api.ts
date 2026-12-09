import type { ErrorCode } from '../../shared/errorCodes.js';
import type { Account, IpcResult } from '../../shared/types.js';

/** Typed error thrown by the renderer API wrapper on `ok: false`. */
export class ApiError extends Error {
  override readonly name = 'ApiError';
  constructor(
    readonly code: ErrorCode,
    message: string,
  ) {
    super(message);
  }
}

/** Unwrap an IpcResult, throwing ApiError on failure (plan Phase 5). */
export async function unwrap<T>(promise: Promise<IpcResult<T>>): Promise<T> {
  const result = await promise;
  if (!result.ok) throw new ApiError(result.error.code, result.error.message);
  return result.data;
}

/** Renderer-facing API: plain promises, typed errors, no IpcResult leakage. */
export const api = {
  accounts: {
    list: (): Promise<Account[]> => unwrap(window.api.accounts.list()),
    add: (input: { label: string; url: string; id?: string }): Promise<Account> =>
      unwrap(window.api.accounts.add(input)),
    remove: (id: string): Promise<null> => unwrap(window.api.accounts.remove(id)),
  },
};
