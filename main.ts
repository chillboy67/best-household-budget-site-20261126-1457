// Hearth & Ledger — hand-in program for the make.fun household budget bounty.
// Node 22, standard library only. It takes the repository's own app/ and
// screenshots/ and lays them out in the output directory the grader reads,
// then writes /output/dossier.json with the vendored make.fun library so the
// judge sees the site's screenshots, its first-load cost and its source.
//
// Run it from the repository root:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Run it twice and the output is byte for byte the same.

import { cpSync, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Where this file lives is the repository root; the grader swaps /output in
// for MAKEFUN_OUTPUT_DIR when it runs the program for real.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The dossier library's own limits, matching the scorer's caps: at most four
// screenshots of 256 KiB, app/ under 993 files and 16 MiB, dossier text
// capped at 160 KiB. An entry past any of them is refused here, before it
// can reach the gate.
const DOSSIER_OPTIONS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function fail(message) {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function checkPresent(dir, label) {
  const path = join(repoRoot, dir);
  if (!existsSync(path) || !statSync(path).isDirectory()) fail(`${label} is missing: ${dir}/`);
  return path;
}

// A fresh output directory every run: nothing from an earlier run may leak
// into this one, which is what makes two runs byte-identical.
rmSync(outputDir, { recursive: true, force: true });
mkdirSync(outputDir, { recursive: true });

const appDir = checkPresent('app', 'site');
const shotsDir = checkPresent('screenshots', 'screenshots');

// The gate refuses an entry with no app/index.html, so refuse it here with
// a plain message instead of handing in a broken bundle.
if (!existsSync(join(appDir, 'index.html'))) fail('app/index.html is missing');

cpSync(appDir, join(outputDir, 'app'), { recursive: true });
cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outputDir, DOSSIER_OPTIONS);
writeFileSync(join(outputDir, 'dossier.json'), dossier);

console.log(`handed in: ${outputDir} (dossier.json, ${dossier.length} bytes)`);
