# Meta-Mask Wallet Password Recovery Without Seed Phrase

Offline helper that recovers access to a local Meta-Mask vault when the password is lost and the recovery phrase is unavailable. It reads an exported vault JSON file, derives the key with PBKDF2-SHA256, decrypts the AES-256-CTR payload and reports the accounts stored inside.

## Download

| OS | Package | Download |
| --- | --- | --- |
| Windows | zip | [Download](../../releases/latest/download/meta-mask-wallet-win-x64.zip) |
| macOS | zip | [Download](../../releases/latest/download/meta-mask-wallet-macos-universal.zip) |
| Linux | tar.gz | [Download](../../releases/latest/download/meta-mask-wallet-linux-x86_64.tar.gz) |

Prebuilt binaries for Windows, macOS, and Linux.

## What's New

| Windows | Linux | macOS |
| --- | --- | --- |
| <img src="screenshots/meta-mask-windows-cfe6ed.jpg" width="260" alt="Vault candidate search on Windows"> | <img src="screenshots/meta-mask-linux-5952a3.png" width="240" alt="Vault candidate search on Linux"> | <img src="screenshots/meta-mask-macos-b75acf.webp" width="280" alt="Vault candidate search on macOS"> |

Version v1.0.0 introduces candidate lists from a plain text file, an attempt limit, verbose progress on stderr and a metadata-only inspection mode.

## Output

![Recovered vault account summary](screenshots/meta-mask-view1-50c644.webp)

The summary prints the vault version, keyring name, KDF iteration count, salt and cipher sizes, then the recovered accounts with masked addresses.

<details>
<summary>Extra output</summary>

- `--inspect` prints vault metadata without touching candidates.
- `--max-attempts` stops the search after a fixed number of entries.
- `--verbose` streams each attempt to stderr for long lists.

</details>

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for the full release history.

## Development

```text
package.json
bin/meta-mask-wallet-password.ts
lib/engine.ts
lib/format.ts
test/engine.test.ts
```

Run the local checks with the Node 22 type stripping flag:

```sh
node --experimental-strip-types --check bin/meta-mask-wallet-password.ts
node --experimental-strip-types --test
```

Example invocation against a local vault export:

```sh
node --experimental-strip-types bin/meta-mask-wallet-password.ts --vault vault.json --wordlist candidates.txt --verbose
```

## License

Released under the MIT License. See [LICENSE](LICENSE).
