import { BrowserWindow } from 'electron';
import type { SecureWindowOptions, WindowFactoryPort, WindowHandle } from './types.js';

/**
 * Every BrowserWindow in the app is created here with the plan §4.1
 * settings locked in. Account windows pass no preloadPath/partition
 * handling beyond this factory — they never receive app privileges.
 */
export function createWindowFactory(): WindowFactoryPort {
  return {
    create(options: SecureWindowOptions): WindowHandle {
      const win = new BrowserWindow({
        width: options.width,
        height: options.height,
        title: options.title,
        show: options.show ?? true,
        webPreferences: {
          ...(options.preloadPath !== undefined ? { preload: options.preloadPath } : {}),
          ...(options.partition !== undefined ? { partition: options.partition } : {}),
          contextIsolation: true,
          nodeIntegration: false,
          sandbox: true,
          webSecurity: true,
          webviewTag: false,
          allowRunningInsecureContent: false,
          experimentalFeatures: false,
        },
      });
      return {
        contents: win.webContents,
        loadURL: (url) => win.loadURL(url),
        loadFile: (path) => win.loadFile(path),
        onClosed: (cb) => {
          win.on('closed', cb);
        },
        focus: () => win.focus(),
        isDestroyed: () => win.isDestroyed(),
        show: () => win.show(),
        hide: () => win.hide(),
        close: () => win.close(),
        webContentsId: () => win.webContents.id,
        send: (channel, payload) => win.webContents.send(channel, payload),
      };
    },
  };
}
