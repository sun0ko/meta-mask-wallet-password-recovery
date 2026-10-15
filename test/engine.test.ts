import assert from 'node:assert/strict';
import test from 'node:test';
import {
  decryptVault,
  encryptVault,
  fingerprint,
  parseKeyring,
  parseVaultRecord,
  recoverWithCandidates,
} from '../lib/engine.ts';
import { formatAccounts, maskAddress } from '../lib/format.ts';

const SALT = 'a1b2c3d4e5f60718293a4b5c6d7e8f90';
const IV = '0f1e2d3c4b5a69788796a5b4c3d2e1f0';
const ITERATIONS = 1000;
const PASS = 'vault-open-42';

function buildKeyring(address: string): string {
  return JSON.stringify({
    vault: {
      data: 'payload',
      iv: IV,
      salt: SALT,
      keyMetadata: { algorithm: 'PBKDF2', params: { iterations: ITERATIONS } },
    },
    accounts: [{ address, type: 'HD Key Tree', name: 'Primary' }],
  });
}

function buildRecord(address: string): string {
  const vault = encryptVault(buildKeyring(address), PASS, SALT, IV, ITERATIONS);
  return JSON.stringify({ version: 3, keyring: 'KeyringController', vault });
}

test('vault round-trip decrypts the keyring with the original password', () => {
  const address = `0x${'ab'.repeat(20)}`;
  const record = parseVaultRecord(buildRecord(address));
  assert.equal(record.keyring, 'KeyringController');
  const plaintext = decryptVault(record.vault, PASS);
  const keyring = parseKeyring(plaintext);
  assert.equal(keyring.accounts.length, 1);
  assert.equal(keyring.accounts[0].address, address);
  assert.equal(keyring.accounts[0].type, 'HD Key Tree');
  assert.notEqual(fingerprint(plaintext), fingerprint(buildKeyring(`0x${'cd'.repeat(20)}`)));
});

test('recovery finds the matching candidate and reports attempts', () => {
  const address = `0x${'ef'.repeat(20)}`;
  const record = parseVaultRecord(buildRecord(address));
  const seen: number[] = [];
  const result = recoverWithCandidates(record, ['wrong-one', 'wrong-two', PASS, 'never-tried'], {
    onProgress: (attempt) => seen.push(attempt),
  });
  assert.equal(result.recovered, true);
  assert.equal(result.attempts, 3);
  assert.equal(result.password, PASS);
  assert.equal(result.accounts[0].address, address);
  assert.deepEqual(seen, [1, 2, 3]);
});

test('recovery returns an empty result when candidates do not match', () => {
  const record = parseVaultRecord(buildRecord(`0x${'11'.repeat(20)}`));
  const result = recoverWithCandidates(record, ['alpha', 'beta'], { maxAttempts: 1 });
  assert.equal(result.recovered, false);
  assert.equal(result.attempts, 1);
  assert.equal(result.password, null);
  assert.deepEqual(result.accounts, []);
});

test('formatting masks long addresses and lists accounts', () => {
  const address = `0x${'9a'.repeat(20)}`;
  assert.equal(maskAddress(address), `${address.slice(0, 6)}…${address.slice(-4)}`);
  const text = formatAccounts([{ address, type: 'HD Key Tree', name: 'Primary' }]);
  assert.match(text, /HD Key Tree/);
  assert.match(text, /Primary/);
  assert.equal(formatAccounts([]), '  (no accounts found)');
});
