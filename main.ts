// Wordfall hand-in program: copies game/ and screenshots/ from this
// repository into the output directory and writes dossier.json with
// buildDossier from vendor/makefun-game.ts.
//
// Node standard library only. Run: MAKEFUN_OUTPUT_DIR=out node main.ts
// (the grader runs it with /output as the output directory).
//
// The output directory itself is never removed, renamed, recreated or
// chmodded — the grader may own it and run this program as a different
// user on a read-only repository. Only entries inside it are cleared.
// Copied files are chmodded 0644 and directories 0755 so the grader
// can read them even when the repository files are read-only.
import {
  chmodSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = resolve(fileURLToPath(new URL(".", import.meta.url)));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");

// Gate caps for this bounty (dossier text 160 KiB, 4 screenshots at
// most 256 KiB each, game/ at most 993 entries / 48 MiB / 1000-byte paths).
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function clearInside(dir: string): void {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

function chmodTree(dir: string): void {
  // Depth-first: directories 0755, files 0644, so a grader running as
  // another user can read everything we copied.
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop()!;
    const stat = lstatSync(current);
    if (stat.isDirectory()) {
      chmodSync(current, 0o755);
      for (const name of readdirSync(current)) stack.push(join(current, name));
    } else if (stat.isFile()) {
      chmodSync(current, 0o644);
    }
  }
}

mkdirSync(outDir, { recursive: true });
clearInside(outDir);

for (const sub of ["game", "screenshots"]) {
  const src = join(repoRoot, sub);
  if (!existsSync(src)) throw new Error(`missing ${sub}/ in repository`);
  cpSync(src, join(outDir, sub), { recursive: true });
}

chmodTree(join(outDir, "game"));
chmodTree(join(outDir, "screenshots"));

const dossier = buildDossier(outDir, CAPS);
writeFileSync(join(outDir, "dossier.json"), dossier);
console.log(`wrote ${outDir}/dossier.json (${dossier.length} bytes)`);
