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
