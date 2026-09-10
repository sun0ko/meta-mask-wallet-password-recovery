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
    .map((account, index) => {
      const label = account.name.length > 0 ? account.name : 'unnamed account';
      return `  ${index + 1}. ${maskAddress(account.address)}  ${account.type}  ${label}`;
    })
    .join('\n');
}

export function formatVaultSummary(record: VaultRecord): string {
  const lines = [
    `vault version : ${record.version}`,
    `keyring       : ${record.keyring}`,
    `kdf iterations: ${record.vault.iterations}`,
    `salt bytes    : ${record.vault.salt.length / 2}`,
    `cipher bytes  : ${record.vault.data.length / 2}`,
  ];
  return lines.join('\n');
}

export function formatResult(result: RecoverResult): string {
  const header = result.recovered
    ? `status        : recovered after ${result.attempts} attempt(s)`
    : `status        : no match after ${result.attempts} attempt(s)`;
  const body = result.recovered ? formatAccounts(result.accounts) : '  (candidate list exhausted)';
  return `${header}\n${body}`;
}

export function formatProgress(attempt: number, candidate: string): string {
  const shown = candidate.length > 24 ? `${candidate.slice(0, 24)}…` : candidate;
  return `attempt ${attempt}: ${shown}`;
}

export function formatReport(record: VaultRecord, result: RecoverResult): string {
  return `${formatVaultSummary(record)}\n${formatResult(result)}`;
}
