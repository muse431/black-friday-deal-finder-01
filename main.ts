// PriceCheck Friday — entrypoint (Node 22, standard library only).
//
// What this program does: it hands the static deal-finder site in
// `app/` plus the `screenshots/` folder to the grader by copying both
// into the output directory, then writes `dossier.json` there with the
// vendored make.fun dossier library. The library reads the site back
// and summarizes it (first-load files and bytes, source listing, and
// the screenshots) for the judge. The vendored library file must stay
// exactly as the kit shipped it — the scorer rebuilds the dossier with
// its own copy and compares the two byte for byte.
//
// Run locally to check the output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// (Inside the grader the output directory is /output.)

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Directory holding this file — the repository root.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));

// The grader gives us /output; local runs use MAKEFUN_OUTPUT_DIR.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fail loudly, before copying anything, when the site is incomplete:
// the grader would refuse an entry with a missing index or no shots.
const shotDir = join(repoRoot, 'screenshots');
if (!existsSync(join(repoRoot, 'app', 'index.html'))) {
  throw new Error('app/index.html is missing — nothing to hand in');
}
if (!existsSync(shotDir) || readdirSync(shotDir).filter((f) => !f.startsWith('.')).length < 3) {
  throw new Error('screenshots/ needs at least 3 images of the site');
}

function copyTree(name: string): void {
  const from = join(repoRoot, name);
  if (!existsSync(from)) return;
  cpSync(from, join(outputDir, name), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyTree('app');
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
copyTree('screenshots');

// Gate caps for this competition: at most 4 screenshots of 256 KiB,
// app/ at most 993 entries and 16 MiB, dossier text at most 160 KiB.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
