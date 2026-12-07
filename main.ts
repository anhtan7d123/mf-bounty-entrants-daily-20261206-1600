// Entry for a make.fun most-entrants bounty (Node 22, standard library only):
// Copies BOUNTY.json from the repository root to /output/BOUNTY.json, where the gate reads it.
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const bountyPath = join(BOT_DIR, 'BOUNTY.json');

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  const raw = readFileSync(bountyPath, 'utf8');
  const parsed = JSON.parse(raw) as { bounties?: unknown };
  if (!Array.isArray(parsed.bounties) || parsed.bounties.length === 0) {
    throw new Error('BOUNTY.json must contain a non-empty "bounties" array');
  }
  for (const url of parsed.bounties) {
    if (typeof url !== 'string' || !url.startsWith('https://make.fun/bounty/')) {
      throw new Error(`Invalid bounty URL in BOUNTY.json: ${String(url)}`);
    }
  }
  copyFileSync(bountyPath, join(OUTPUT_DIR, 'BOUNTY.json'));
  console.log(`Copied BOUNTY.json (${parsed.bounties.length} bounties) to ${OUTPUT_DIR}`);
} catch (err) {
  console.error(`BOUNTY.json error in ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
