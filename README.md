# Multi-Session Platform

A local-first, cross-platform (Windows / macOS / Linux) Electron desktop app
that keeps isolated, persistent browser sessions for your own accounts.
**A session keeper, not a session maker:** you sign in normally in each
account window; the app never reads, copies, or forges cookies or credentials.

Personal use, non-commercial. Implementation follows the v3.1 master plan
(owner amendments 2026-12-09: cross-platform target; Phases 16–18
resequenced to after Phase 8 — see `docs/DECISIONS.md`).

## Status

Phase 1 (environment + repository) complete. No application code yet;
scaffold arrives in Phase 2.

## Development hosts

Authoring can happen anywhere. Running `dev`, e2e (Playwright-Electron),
and packaging require a real Windows, macOS, or Linux desktop (or CI
runners for those OSes). Node major is pinned in `.nvmrc` (D-01).

## Documentation

- `docs/ARCHITECTURE.md`, `docs/SECURITY.md`, `docs/QUIRKS.md`,
  `docs/DECISIONS.md`, `docs/CHANGELOG.md`
