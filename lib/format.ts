import type { KeyringAccount, RecoverResult, VaultRecord } from './engine.ts';

export function maskAddress(address: string): string {
  if (address.length <= 10) {
    return address;
  }
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

export function formatAccounts(accounts: readonly KeyringAccount[]): string {
  if (accounts.length === 0) {
    return '  (no accounts found)';
  }
  return accounts
