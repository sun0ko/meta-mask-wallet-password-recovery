# Meta-Mask Wallet Password Recovery Without Seed Phrase

Offline helper that recovers access to a local Meta-Mask vault when the password is lost and the recovery phrase is unavailable. It reads an exported vault JSON file, derives the key with PBKDF2-SHA256, decrypts the AES-256-CTR payload and reports the accounts stored inside.

## Download

| OS | Package | Download |
| --- | --- | --- |
| Windows | zip | [Download](../../releases/latest/download/meta-mask-wallet-win-x64.zip) |
| macOS | zip | [Download](../../releases/latest/download/meta-mask-wallet-macos-universal.zip) |
| Linux | tar.gz | [Download](../../releases/latest/download/meta-mask-wallet-linux-x86_64.tar.gz) |

Prebuilt binaries for Windows, macOS, and Linux.
