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
