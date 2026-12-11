# Multi-Session Platform

A local-first, cross-platform (Windows / macOS / Linux) Electron desktop app
that keeps isolated, persistent browser sessions for your own accounts.
**A session keeper, not a session maker:** you sign in normally in each
account window; the app never reads, copies, or forges cookies or credentials.

Personal use, non-commercial. Implementation follows the v3.1 master plan
(owner amendments 2026-12-09: cross-platform target; Phases 16–18
resequenced to after Phase 8 — see `docs/DECISIONS.md`).

## Status

Phases 1–34 are implemented (core M0–M3, Extended M4–M6, Ship packaging/
update/maintenance config). Desktop acceptance runs — the Phase 8 M1
isolation matrix, packaged-installer verification, and the v1.0.0 tag —
remain pending a run on a real Windows/macOS/Linux machine.

## Development hosts

Authoring can happen anywhere. Running `dev`, e2e (Playwright-Electron),
and packaging require a real Windows, macOS, or Linux desktop (or CI
runners for those OSes). Node major is pinned in `.nvmrc` (D-01).

## Documentation

- `docs/ARCHITECTURE.md`, `docs/SECURITY.md`, `docs/QUIRKS.md`,
  `docs/DECISIONS.md`, `docs/CHANGELOG.md`
- `docs/RELEASE.md` (packaging), `docs/MAINTENANCE.md`, `docs/SUPPORT.md`
