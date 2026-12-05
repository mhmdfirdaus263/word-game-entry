// main.ts — Letterstorm's hand-in program (Node 22, standard library only).
// The game itself is the static site in game/ (open game/index.html in a
// browser and play; no build step, no network). This program copies game/
// and screenshots/ into /output and writes /output/dossier.json with the
// kit's vendored buildDossier, byte for byte what the gate rebuilds.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

// The gate's caps for this bounty (from the kit's gate.json): the dossier
// text budget, at most 4 screenshots of 256 KiB, at most 993 entries and
// 48 MiB under game/, and no game path longer than 1000 bytes.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(repoDir, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoDir, 'screenshots'))) {
  cpSync(join(repoDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, CAPS));
  console.log('main.ts: game/ and screenshots/ handed in; dossier.json written.');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  for (const problem of inspectHandIn(outDir)) console.error(`  - ${problem}`);
  process.exitCode = 1;
}

// When buildDossier refuses, it names only the first problem it met. This
// walk lists the rest in plain words — oversize screenshots, a missing
// index.html, a tree over its caps — so a maker fixing the entry sees them
// all in one run. It only reads names and sizes, never file contents.
function inspectHandIn(dir: string): string[] {
  const problems: string[] = [];
  const walk = (path: string, rel: string, acc: { entries: number; bytes: number }) => {
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      const childRel = rel === '' ? entry.name : `${rel}/${entry.name}`;
      acc.entries += 1;
      if (Buffer.byteLength(childRel) > (CAPS.game_path_max_bytes ?? 1000)) {
        problems.push(`game/${childRel}: path over ${CAPS.game_path_max_bytes} bytes`);
      }
      const childPath = join(path, entry.name);
      if (entry.isDirectory()) walk(childPath, childRel, acc);
      else if (entry.isFile()) acc.bytes += lstatSync(childPath).size;
      else problems.push(`game/${childRel}: not a plain file or directory`);
    }
  };
  const gameDir = join(dir, 'game');
  if (!existsSync(join(gameDir, 'index.html'))) problems.push('game/index.html is missing');
  const acc = { entries: 0, bytes: 0 };
  walk(gameDir, '', acc);
  if (acc.entries > (CAPS.game_max_files ?? 993)) {
    problems.push(`game/ holds ${acc.entries} entries (max ${CAPS.game_max_files})`);
  }
  if (acc.bytes > (CAPS.game_max_bytes ?? 50331648)) {
    problems.push(`game/ totals ${acc.bytes} bytes (max ${CAPS.game_max_bytes})`);
  }
  const shotsDir = join(dir, 'screenshots');
  if (existsSync(shotsDir)) {
    const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.'));
    if (shots.length > (CAPS.screenshots?.max ?? 4)) {
      problems.push(`screenshots/ holds ${shots.length} files (max ${CAPS.screenshots?.max})`);
    }
    for (const name of shots) {
      const bytes = lstatSync(join(shotsDir, name)).size;
      if (bytes > (CAPS.screenshots?.max_bytes ?? 262144)) {
        problems.push(`screenshots/${name} is ${bytes} bytes (max ${CAPS.screenshots?.max_bytes})`);
      }
    }
  }
  return problems;
}
