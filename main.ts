// Entry program for the make.fun money-contributed bounty
// (bounty-contributed-daily-20261207-0800, Node 22, standard library only).
//
// The entry itself is the bounties named in BOUNTY.json: bounties of our own,
// launched through make.fun's sponsor flow, each charging an entry fee. The
// house reads the money their counted entrants paid in make.fun's own
// database, so nothing this program writes about the bounties is scored.
//
// All this program has to do is hand BOUNTY.json over to the grader: it reads
// the file from the repository, checks it is a JSON object naming a list of
// bounties (or a single url), and writes the exact same bytes to the output
// directory. It uses no network, no clock and no files outside the repo, and
// it prints nothing on success, so two runs write identical bytes.
//
// Local run, the way the grader runs it:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const SOURCE = join(BOT_DIR, 'BOUNTY.json');
const TARGET = join(OUTPUT_DIR, 'BOUNTY.json');

function fail(message: string): never {
  console.error(`BOUNTY.json: ${message}`);
  process.exit(1);
}

let raw: Buffer;
try {
  raw = readFileSync(SOURCE);
} catch (err) {
  fail(`could not be read from ${SOURCE}: ${(err as Error).message}`);
}

if (raw.length > 16384) {
  fail(`is ${raw.length} bytes; the file must be at most 16384 bytes.`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw.toString('utf8'));
} catch (err) {
  fail(`is not valid JSON: ${(err as Error).message}`);
}

if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
  fail('must be a JSON object naming bounties (or a single url).');
}

const record = parsed as Record<string, unknown>;
const hasList = Array.isArray(record.bounties);
const hasUrl = typeof record.url === 'string';
if (hasList === hasUrl) {
  fail('must name either "bounties" or "url", not both and not neither.');
}
if (hasList) {
  const list = record.bounties as unknown[];
  if (list.length < 1 || list.length > 100) {
    fail(`names ${list.length} bounties; the list must hold 1 to 100.`);
  }
  for (const item of list) {
    if (typeof item !== 'string' || item.trim().length === 0) {
      fail('every named bounty must be a non-empty string.');
    }
    if (item.length > 2048) {
      fail('every named bounty must be at most 2048 characters.');
    }
  }
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(TARGET, raw);
