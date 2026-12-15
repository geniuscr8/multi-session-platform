import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

const requireCjs = createRequire(import.meta.url);
const fuses = requireCjs('../../../build/fuses.cjs') as {
  REQUIRED_FUSES: Record<string, unknown>;
  electronBinaryIn(dir: string, platform: string): string;
};

describe('Electron fuses (plan Phase 20)', () => {
  it('sets every fuse we require, strictly', () => {
    const values = fuses.REQUIRED_FUSES;
    expect(values['strictlyRequireAllFuses']).toBe(true);
    // FuseV1Options indexes 0..8 must all be present.
    for (let i = 0; i <= 8; i += 1) {
      expect(values[String(i)], `fuse ${i}`).toBeDefined();
    }
    // @electron/fuses v2 config values are booleans (true=ENABLE).
    const { FuseV1Options } = requireCjs('@electron/fuses') as {
      FuseV1Options: Record<string, number>;
    };
    expect(values[String(FuseV1Options.RunAsNode)]).toBe(false);
    expect(values[String(FuseV1Options.EnableNodeCliInspectArguments)]).toBe(false);
    expect(values[String(FuseV1Options.EnableNodeOptionsEnvironmentVariable)]).toBe(false);
    expect(values[String(FuseV1Options.GrantFileProtocolExtraPrivileges)]).toBe(false);
    expect(values[String(FuseV1Options.EnableEmbeddedAsarIntegrityValidation)]).toBe(true);
    expect(values[String(FuseV1Options.OnlyLoadAppFromAsar)]).toBe(true);
    expect(values[String(FuseV1Options.EnableCookieEncryption)]).toBe(true);
  });

  it('maps platforms to packaged binary paths', () => {
    expect(fuses.electronBinaryIn('/out', 'win32')).toContain('Multi-Session Platform.exe');
    expect(fuses.electronBinaryIn('/out', 'darwin')).toContain('Multi-Session Platform.app');
    expect(fuses.electronBinaryIn('/out', 'linux')).toContain('multi-session-app');
  });
});
