# Architecture

Main (Node) owns storage, crypto, windows, IPC, and updates.
Preload exposes a narrow typed API per window.
Renderer (Preact) is UI only.
Shared holds types, the IPC contract, error codes, and validators.
Platform adapters in main isolate Electron and Node APIs for testing.

Target: cross-platform Electron desktop (Windows / macOS / Linux).
Per-OS paths use Electron `userData`; no OS-specific path is hardcoded
outside `src/main/platform/` and `src/main/system/paths.ts`.
