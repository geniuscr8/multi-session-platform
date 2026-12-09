import type { Account, Config } from '../../shared/types.js';

/**
 * User-agent resolution (plan Phase 9, seeded in Phase 6).
 * Compatibility option only: it must never be used to evade site controls.
 * Presets are reviewed quarterly (Phase 34) against the pinned Electron.
 */
export interface UserAgentPresets {
  'chrome-win': string;
  'edge-win': string;
  'firefox-win': string;
  'safari-mac': string;
}

function platformToken(platform: string): string {
  switch (platform) {
    case 'darwin':
      return 'Macintosh; Intel Mac OS X 10_15_7';
    case 'win32':
      return 'Windows NT 10.0; Win64; x64';
    default:
      return 'X11; Linux x86_64';
  }
}

/**
 * Default identity mirrors the Electron baseline: the bundled Chromium
 * version is read at runtime rather than hardcoded and going stale.
 */
export function defaultUserAgent(
  platform: string = process.platform,
  chromeVersion: string = process.versions.chrome ?? '',
): string {
  return `Mozilla/5.0 (${platformToken(platform)}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${chromeVersion} Safari/537.36`;
}

/** Resolution: account override → global default → built-in chrome preset. */
export function resolveUserAgent(account: Pick<Account, 'userAgent'>, config: Pick<Config, 'defaultUserAgent'>): string {
  return account.userAgent ?? config.defaultUserAgent ?? defaultUserAgent();
}
