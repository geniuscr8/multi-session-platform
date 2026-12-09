import { shell } from 'electron';
import type { ShellPort } from './types.js';

export function createShellAdapter(): ShellPort {
  return {
    openExternal: (url) => shell.openExternal(url),
  };
}
