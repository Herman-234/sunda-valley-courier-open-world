// Sunda Valley Courier — entry program (Node 22, standard library only).
//
// The game itself is the static site in game/: open game/index.html in a
// desktop browser and it runs fully offline, no network request, no
// library. This program hands the entry in: it copies game/ and
// screenshots/ beside this file into the output directory and writes
// dossier.json, the summary the judge reads, using the vendored
// make.fun library in vendor/makefun-game.ts.
//
// Run locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The scorer's caps: dossier text budget, at most four screenshots of
// at most 256 KiB each, and the game tree limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, "dossier.json"), dossier);
  const bytes = Buffer.byteLength(dossier);
  console.log(`Sunda Valley Courier: dossier.json written (${bytes} bytes) to ${out}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`dossier refused: ${err.message}`);
  console.error("Fix the named file, then run again before submitting.");
  process.exitCode = 1;
}
