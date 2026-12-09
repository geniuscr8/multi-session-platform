/**
 * Narrow platform ports (plan §4.3/Phase 2). Only this folder and entry
 * files may import `electron` or `node:fs`; everything else in main
 * receives these ports by parameter so it can be unit tested with fakes.
 */

export interface AppPort {
  getVersion(): string;
  getUserDataPath(): string;
  isPackaged(): boolean;
  quit(): void;
  whenReady(): Promise<void>;
  onWindowAllClosed(cb: () => void): void;
  onActivate(cb: () => void): void;
}

export interface SessionPort {
  /** Opaque Electron session handle for a persist: partition. */
  fromPartition(partition: string): unknown;
}

/** IPC registration port: production wraps Electron ipcMain.handle. */
export interface IpcMainPort {
  handle(
    channel: string,
    listener: (event: unknown, payload: unknown) => Promise<unknown>,
  ): void;
}

/** Minimal window handle the rest of main is allowed to touch. */
export interface WindowHandle {
  loadURL(url: string): Promise<void>;
  loadFile(path: string): Promise<void>;
  onClosed(cb: () => void): void;
  focus(): void;
  isDestroyed(): boolean;
  show(): void;
  hide(): void;
  close(): void;
  webContentsId(): number;
}

export interface SecureWindowOptions {
  width: number;
  height: number;
  title: string;
  preloadPath?: string;
  partition?: string;
  show?: boolean;
}

export interface WindowFactoryPort {
  create(options: SecureWindowOptions): WindowHandle;
}

export interface ClipboardPort {
  writeText(text: string): Promise<void>;
  readText(): Promise<string>;
}

export interface PowerPort {
  getIdleTimeSeconds(): number;
  onSuspend(cb: () => void): void;
  onResume(cb: () => void): void;
}

export interface FileSystemPort {
  readText(path: string): Promise<string>;
  writeText(path: string, data: string): Promise<void>;
  appendText(path: string, data: string): Promise<void>;
  fileSize(path: string): Promise<number>;
  rename(from: string, to: string): Promise<void>;
  mkdir(path: string): Promise<void>;
  exists(path: string): Promise<boolean>;
  remove(path: string): Promise<void>;
  removeRecursive(path: string): Promise<void>;
  readdir(path: string): Promise<string[]>;
  /** Flush file contents to disk where the platform supports it. */
  syncFile(path: string): Promise<void>;
}

export interface RandomSource {
  bytes(count: number): Uint8Array;
}

export interface ClockPort {
  now(): Date;
  nowIso(): string;
  monotonicMs(): number;
}
