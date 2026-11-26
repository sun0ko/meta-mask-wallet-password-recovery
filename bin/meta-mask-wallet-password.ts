#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { formatProgress, formatReport, formatVaultSummary } from '../lib/format.ts';
import { parseVaultRecord, recoverWithCandidates } from '../lib/engine.ts';
import type { RecoverResult, VaultRecord } from '../lib/engine.ts';

interface Flags {
  readonly vault: string | null;
  readonly wordlist: string | null;
  readonly inspect: boolean;
  readonly maxAttempts: number | null;
  readonly verbose: boolean;
  readonly help: boolean;
}

const USAGE = [
  'meta-mask-wallet-password — offline local vault password recovery helper',
  '',
  'Usage:',
  '  meta-mask-wallet-password --vault <file.json> [--wordlist <file.txt>]',
  '  meta-mask-wallet-password --vault <file.json> --inspect',
  '',
  'Flags:',
  '  --vault <path>        local vault JSON exported from the browser profile',
  '  --wordlist <path>     newline separated candidate list, one per line',
  '  --max-attempts <n>    stop after n candidates',
  '  --inspect             print vault metadata without running candidates',
  '  --verbose             stream each candidate attempt to stderr',
  '  --help                show this message',
].join('\n');

function parseFlags(argv: readonly string[]): Flags {
  let vault: string | null = null;
  let wordlist: string | null = null;
  let inspect = false;
  let maxAttempts: number | null = null;
  let verbose = false;
  let help = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--vault') {
      vault = argv[i + 1] ?? null;
      i += 1;
    } else if (arg === '--wordlist') {
      wordlist = argv[i + 1] ?? null;
      i += 1;
    } else if (arg === '--max-attempts') {
      const raw = argv[i + 1];
      const parsed = raw === undefined ? Number.NaN : Number.parseInt(raw, 10);
      if (Number.isInteger(parsed) && parsed > 0) {
        maxAttempts = parsed;
      }
      i += 1;
    } else if (arg === '--inspect') {
      inspect = true;
    } else if (arg === '--verbose') {
      verbose = true;
    } else if (arg === '--help' || arg === '-h') {
      help = true;
    }
  }
  return { vault, wordlist, inspect, maxAttempts, verbose, help };
}

function readCandidates(path: string): string[] {
  return readFileSync(path, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function run(argv: readonly string[]): number {
  const flags = parseFlags(argv);
  if (flags.help || flags.vault === null) {
    process.stdout.write(`${USAGE}\n`);
    return flags.help ? 0 : 2;
  }
  const record: VaultRecord = parseVaultRecord(readFileSync(flags.vault, 'utf8'));
  if (flags.inspect) {
    process.stdout.write(`${formatVaultSummary(record)}\n`);
    return 0;
  }
  if (flags.wordlist === null) {
    process.stderr.write('error: --wordlist is required unless --inspect is used\n');
    return 2;
  }
  const candidates = readCandidates(flags.wordlist);
  const result: RecoverResult = recoverWithCandidates(record, candidates, {
    maxAttempts: flags.maxAttempts ?? undefined,
    onProgress: flags.verbose
      ? (attempt, candidate) => process.stderr.write(`${formatProgress(attempt, candidate)}\n`)
      : undefined,
  });
  process.stdout.write(`${formatReport(record, result)}\n`);
  return result.recovered ? 0 : 1;
}

process.exitCode = run(process.argv.slice(2));
