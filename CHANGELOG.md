# Changelog

## v1.0.0

- Offline vault parsing for exported Meta-Mask vault JSON records.
- PBKDF2-SHA256 key derivation and AES-256-CTR decryption of the keyring payload.
- Candidate recovery loop with attempt limit, progress callback and account reporting.
- Flag-driven CLI with `--vault`, `--wordlist`, `--max-attempts`, `--inspect` and `--verbose`.
- Unit tests covering round-trip decryption, recovery success, exhausted candidates and output formatting.
