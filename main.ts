// Household budget site — submission packager.
//
// The site itself lives in app/ as plain static files (index.html plus its
// ES modules and stylesheet, no build step, nothing fetched over the
// network). This script is only the hand-in step: it stages a clean copy of
// app/ and screenshots/ into the output directory and asks the vendored
// make.fun library to write dossier.json there, the summary the judge
// reads (screenshots, first-load files and bytes, and the source text).
// vendor/makefun-frontend.ts must stay untouched — the scorer re-runs its
// own copy and requires dossier.json to match it byte for byte.
//
// Run it with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Inside the grader's container MAKEFUN_OUTPUT_DIR is unset and the
// output directory defaults to /output. Serve the site locally with
// `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Where this file sits on disk, so the staged copies are found no matter
// which working directory the script is launched from.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));

// The grader reads from /output; locally MAKEFUN_OUTPUT_DIR overrides it.
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Gate limits from the scorer's reference (gate.json). Only
// text_max_bytes shapes the dossier bytes; the rest make this script fail
// exactly where the scorer would refuse the entry: more than 4 screenshots
// or one over 256 KiB, more than 993 files/directories in app/, or app/
// files totalling over 16 MiB.
const dossierLimits = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
} as const;

// Fail fast with a readable message when the site folder is missing,
// instead of letting the copy step die on a bare filesystem error.
function requireSiteFolder(): void {
  const entry = join(repoRoot, 'app', 'index.html');
  if (!existsSync(entry)) {
    throw new Error(`household budget site: app/index.html not found next to main.ts (looked for ${entry})`);
  }
}

// Stage one source tree into the output directory, creating the target
// first so the copy never fails on a missing parent.
function stageTree(sourceName: string): void {
  const source = join(repoRoot, sourceName);
  const target = join(destination, sourceName);
  mkdirSync(target, { recursive: true });
  cpSync(source, target, { recursive: true });
}

function stageSite(): void {
  mkdirSync(destination, { recursive: true });
  stageTree('app');
  // Screenshots are optional on disk but expected for a real entry: copy
  // them when present, skip silently when the folder is absent so a
  // screenshot-less dry run still produces a dossier to inspect.
  if (existsSync(join(repoRoot, 'screenshots'))) {
    stageTree('screenshots');
  } else {
    console.log('household budget site: no screenshots/ folder found, staging app/ only');
  }
}

function writeSummary(): void {
  const dossier = buildDossier(destination, dossierLimits);
  writeFileSync(join(destination, 'dossier.json'), dossier);
}

function main(): void {
  requireSiteFolder();
  stageSite();
  writeSummary();
  // Guard against a silent partial write: the dossier is the artefact the
  // judge reads, so confirm it landed before reporting success.
  const dossierPath = join(destination, 'dossier.json');
  if (!existsSync(dossierPath)) {
    throw new Error(`household budget site: dossier.json missing after write (${dossierPath})`);
  }
  console.log(`household budget site: dossier written to ${dossierPath}`);
}

main();
