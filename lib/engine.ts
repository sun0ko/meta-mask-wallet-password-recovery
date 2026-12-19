import { createCipheriv, createDecipheriv, createHash, pbkdf2Sync } from 'node:crypto';

export interface VaultData {
  readonly salt: string;
  readonly iv: string;
  readonly data: string;
  readonly iterations: number;
}

export interface VaultRecord {
  readonly version: number;
  readonly keyring: string;
  readonly vault: VaultData;
}

export interface KeyringAccount {
  readonly address: string;
  readonly type: string;
  readonly name: string;
}

export interface Keyring {
  readonly vault: {
    readonly data: string;
    readonly iv: string;
    readonly salt: string;
    readonly keyMetadata: { readonly algorithm: string; readonly params: { readonly iterations: number } };
  };
  readonly accounts: readonly KeyringAccount[];
}

export type ProgressHandler = (attempt: number, candidate: string) => void;

export interface RecoverOptions {
  readonly maxAttempts?: number;
  readonly onProgress?: ProgressHandler;
}

export interface RecoverResult {
  readonly recovered: boolean;
  readonly attempts: number;
  readonly password: string | null;
  readonly accounts: readonly KeyringAccount[];
}

export interface CandidateSource {
  next(): string | null;
}

const DIGEST = 'sha256';
const KEY_LENGTH = 32;
const CIPHER = 'aes-256-ctr';
const MIN_ITERATIONS = 1000;

export function isHex(value: string): boolean {
  return value.length > 0 && value.length % 2 === 0 && /^[0-9a-fA-F]+$/.test(value);
}

export function deriveKey(password: string, saltHex: string, iterations: number): Buffer {
  if (!Number.isInteger(iterations) || iterations < MIN_ITERATIONS) {
    throw new RangeError(`iterations must be an integer >= ${MIN_ITERATIONS}`);
  }
  if (!isHex(saltHex)) {
    throw new RangeError('salt must be an even-length hex string');
  }
  return pbkdf2Sync(password, Buffer.from(saltHex, 'hex'), iterations, KEY_LENGTH, DIGEST);
}

export function encryptVault(plaintext: string, password: string, saltHex: string, ivHex: string, iterations: number): VaultData {
  if (!isHex(ivHex) || ivHex.length !== 32) {
    throw new RangeError('iv must be 16 bytes of hex');
  }
  const key = deriveKey(password, saltHex, iterations);
  const cipher = createCipheriv(CIPHER, key, Buffer.from(ivHex, 'hex'));
  const data = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  return { salt: saltHex.toLowerCase(), iv: ivHex.toLowerCase(), data: data.toString('hex'), iterations };
}

export function decryptVault(vault: VaultData, password: string): string {
  if (!isHex(vault.data) || !isHex(vault.iv) || vault.iv.length !== 32) {
    throw new RangeError('vault payload is malformed');
  }
  const key = deriveKey(password, vault.salt, vault.iterations);
  const decipher = createDecipheriv(CIPHER, key, Buffer.from(vault.iv, 'hex'));
  const plain = Buffer.concat([decipher.update(Buffer.from(vault.data, 'hex')), decipher.final()]);
  return plain.toString('utf8');
}

export function parseVaultRecord(raw: string): VaultRecord {
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== 'object' || parsed === null) {
    throw new TypeError('vault record must be a JSON object');
  }
  const record = parsed as Record<string, unknown>;
  if (typeof record.keyring !== 'string') {
    throw new TypeError('vault record is missing the keyring field');
  }
  const vault = record.vault as Record<string, unknown> | undefined;
  if (!vault || typeof vault !== 'object') {
    throw new TypeError('vault record is missing the vault field');
  }
  const iterations = Number(vault.iterations);
  if (!Number.isInteger(iterations) || iterations < MIN_ITERATIONS) {
    throw new RangeError('vault record has invalid iteration count');
  }
  return {
    version: typeof record.version === 'number' ? record.version : 1,
    keyring: record.keyring,
    vault: {
      salt: String(vault.salt),
      iv: String(vault.iv),
      data: String(vault.data),
      iterations,
    },
  };
}

export function parseKeyring(plaintext: string): Keyring {
  const parsed: unknown = JSON.parse(plaintext);
  if (typeof parsed !== 'object' || parsed === null) {
    throw new TypeError('decrypted keyring must be a JSON object');
  }
  const keyring = parsed as Record<string, unknown>;
  const vault = keyring.vault as Record<string, unknown> | undefined;
  const accounts = keyring.accounts;
  if (!vault || typeof vault !== 'object' || !Array.isArray(accounts)) {
    throw new TypeError('decrypted keyring is missing vault or accounts');
  }
  const meta = vault.keyMetadata as Record<string, unknown> | undefined;
  const params = meta?.params as Record<string, unknown> | undefined;
  const normalized: KeyringAccount[] = accounts.map((entry) => {
    const item = entry as Record<string, unknown>;
    return {
      address: String(item.address ?? ''),
      type: String(item.type ?? 'unknown'),
      name: String(item.name ?? ''),
    };
  });
  return {
    vault: {
      data: String(vault.data ?? ''),
      iv: String(vault.iv ?? ''),
      salt: String(vault.salt ?? ''),
      keyMetadata: {
        algorithm: String(meta?.algorithm ?? 'PBKDF2'),
        params: { iterations: Number(params?.iterations ?? 0) },
      },
    },
    accounts: normalized,
  };
}

export function fingerprint(plaintext: string): string {
  return createHash(DIGEST).update(plaintext, 'utf8').digest('hex').slice(0, 16);
}

export function recoverWithSource(record: VaultRecord, source: CandidateSource, options: RecoverOptions = {}): RecoverResult {
  const limit = options.maxAttempts ?? Number.POSITIVE_INFINITY;
  let attempts = 0;
  while (attempts < limit) {
    const candidate = source.next();
    if (candidate === null) {
      break;
    }
    attempts += 1;
    options.onProgress?.(attempts, candidate);
    try {
      const plaintext = decryptVault(record.vault, candidate);
      const keyring = parseKeyring(plaintext);
      return { recovered: true, attempts, password: candidate, accounts: keyring.accounts };
    } catch {
      continue;
    }
  }
  return { recovered: false, attempts, password: null, accounts: [] };
}

export function recoverWithCandidates(record: VaultRecord, candidates: readonly string[], options: RecoverOptions = {}): RecoverResult {
  let index = 0;
  const source: CandidateSource = {
    next(): string | null {
      if (index >= candidates.length) {
        return null;
      }
      const value = candidates[index];
      index += 1;
      return value;
    },
  };
  return recoverWithSource(record, source, options);
}
