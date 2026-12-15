// Canonical Electron fuse values (plan Phase 20). The packaged-binary
// verification happens in the Phase 32 packaging gate on a desktop host;
// this module is the single source the packager hook and tests read.
const { FuseV1Options } = require('@electron/fuses');

// @electron/fuses v2 takes booleans (true = ENABLE, false = DISABLE);
// passing FuseState numerics would be read as truthy = ENABLE.
const REQUIRED_FUSES = {
  version: '1',
  strictlyRequireAllFuses: true,
  [FuseV1Options.RunAsNode]: false,
  [FuseV1Options.EnableNodeCliInspectArguments]: false,
  [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
  [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
  [FuseV1Options.OnlyLoadAppFromAsar]: true,
  [FuseV1Options.GrantFileProtocolExtraPrivileges]: false,
  [FuseV1Options.EnableCookieEncryption]: true,
  [FuseV1Options.LoadBrowserProcessSpecificV8Snapshot]: false,
  [FuseV1Options.WasmTrapHandlers]: true,
};

async function applyFusesToBinary(electronBinaryPath) {
  const { flipFuses } = require('@electron/fuses');
  await flipFuses(electronBinaryPath, { ...REQUIRED_FUSES });
}

function electronBinaryIn(appOutDir, platform) {
  const { join } = require('node:path');
  switch (platform) {
    case 'win32':
      return join(appOutDir, 'Multi-Session Platform.exe');
    case 'darwin':
      return join(appOutDir, 'Multi-Session Platform.app', 'Contents', 'MacOS', 'Multi-Session Platform');
    default:
      return join(appOutDir, 'multi-session-app');
  }
}

module.exports = { REQUIRED_FUSES, applyFusesToBinary, electronBinaryIn };
