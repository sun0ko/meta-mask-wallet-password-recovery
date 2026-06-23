import { createCipheriv, createDecipheriv, createHash, pbkdf2Sync } from 'node:crypto';

export interface VaultData {
  readonly salt: string;
  readonly iv: string;
  readonly data: string;
  readonly iterations: number;
