// Black Friday Beacon — hand-in program (Node 22, standard library only).
//
// What it does: takes this repository's app/ (the static deal-finder site)
// and screenshots/ (renders of the site) and hands them in as /output:
// app/ and screenshots/ copied over, plus /output/dossier.json, the summary
// the judge reads, built with the vendored make.fun library.
//
// The library must stay exactly as the kit ships it: the scorer rebuilds the
// dossier with its own copy and compares the two byte for byte.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Run twice and the bytes must come out identical.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's caps for this bounty: keep the hand-in inside them.
const DOSSIER_TEXT_CAP = 163840;
const SHOT_LIMIT = 4;
const SHOT_MAX_BYTES = 262144;
const APP_MAX_ENTRIES = 993;
const APP_MAX_BYTES = 16777216;

function mustExist(path, label) {
  if (!existsSync(path)) {
    throw new Error("missing " + label + ": " + path);
  }
}

function countShots(dir) {
  return readdirSync(dir)
    .filter((name) => !name.startsWith("."))
    .filter((name) => /\.(png|jpe?g)$/i.test(name));
}

mustExist(join(repoRoot, "app", "index.html"), "app/index.html");
mustExist(join(repoRoot, "screenshots"), "screenshots/");

const shots = countShots(join(repoRoot, "screenshots"));
if (shots.length < 3 || shots.length > SHOT_LIMIT) {
  throw new Error("expected 3 or 4 screenshots, found " + shots.length);
}

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, "app"), join(outputDir, "app"), { recursive: true });
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
cpSync(join(repoRoot, "screenshots"), join(outputDir, "screenshots"), { recursive: true });

const dossier = buildDossier(outputDir, {
  text_max_bytes: DOSSIER_TEXT_CAP,
  screenshots: { max: SHOT_LIMIT, max_bytes: SHOT_MAX_BYTES },
  app_max_files: APP_MAX_ENTRIES,
  app_max_bytes: APP_MAX_BYTES,
});

writeFileSync(join(outputDir, "dossier.json"), dossier);
