# Meta-Mask Wallet Password Recovery Without Seed Phrase

Offline helper that recovers access to a local Meta-Mask vault when the password is lost and the recovery phrase is unavailable. It reads an exported vault JSON file, derives the key with PBKDF2-SHA256, decrypts the AES-256-CTR payload and reports the accounts stored inside.

## Download

| OS | Package | Download |
