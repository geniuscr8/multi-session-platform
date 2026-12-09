# Security

- Session keeper only. Never forges, copies, or injects sessions.
- Sensitive data encrypted at rest from (resequenced) Phase 17 onward. Plaintext inventory: see the table in the plan (§6.1).
- No telemetry. No password recovery, by design.
- The master password does not protect live sessions from other programs running as your OS user (Windows account / macOS user / Linux user alike).
- Use full-disk encryption on the drive that holds the app's data: BitLocker (Windows), FileVault (macOS), or LUKS (Linux).
- Treat the partitions folder like a password.
