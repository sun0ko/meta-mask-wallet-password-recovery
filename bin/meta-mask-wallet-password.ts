#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { formatProgress, formatReport, formatVaultSummary } from '../lib/format.ts';
import { parseVaultRecord, recoverWithCandidates } from '../lib/engine.ts';
import type { RecoverResult, VaultRecord } from '../lib/engine.ts';

interface Flags {
