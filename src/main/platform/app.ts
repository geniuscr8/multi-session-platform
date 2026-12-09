import { app } from 'electron';
import type { AppPort } from './types.js';

export function createAppAdapter(): AppPort {
  return {
    getVersion: () => app.getVersion(),
    getUserDataPath: () => app.getPath('userData'),
    isPackaged: () => app.isPackaged,
    quit: () => app.quit(),
    whenReady: () => app.whenReady(),
    onWindowAllClosed: (cb) => {
      app.on('window-all-closed', cb);
    },
    onActivate: (cb) => {
      app.on('activate', cb);
    },
    onSessionCreated: (cb) => {
      app.on('session-created', (session) => {
        cb(session);
      });
    },
  };
}
