# Changelog

## [Unreleased]

### v3.1 specification revision
- Applied review findings: session policy ownership (Phase 6), key hierarchy with HKDF only, backup key and size-cap rules, recovery mode without automatic reset, opaque partition keys, plaintext inventory, D-decision log, fuses, DI seams, fixture-server testing, and phase-specific gates.

### Owner amendments (2026-12-09)
- Target retargeted from Windows-only to cross-platform Electron desktop (Windows/macOS/Linux).
- Phases 16–18 resequenced to immediately after Phase 8 (encryption before dashboard polish and real-data use).

### Added
- Phase 1: environment and repository setup (starter files from plan §13; D-01 resolved to Node 26 LTS, D-02 keytar verification recorded).
