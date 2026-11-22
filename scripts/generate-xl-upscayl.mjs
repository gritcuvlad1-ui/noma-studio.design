/* ═════════════════════════════════════════════════
   VARIANTE „-xl” PENTRU LIGHTBOX (adăugat 2026-10-28)

   De ce: 109 din 260 de poze de portofoliu au originalul sub 1400 px (unele
   doar 640-1024), iar restul ajung la 1920 px. În lightbox (poza deschisă pe
   tot ecranul) și mai ales la apropiere cu degetele ieșeau moi. Se aplică pe
   TOATE pozele, la 2× originalul, plafonat la 2560 px. Aici fiecare astfel de poză e mărită 4× cu
   Upscayl (AI, local, modelul high-fidelity-4x), apoi micșorată la 2× lățimea
   originalului și salvată ca `<nume>-xl.avif` + `<nume>-xl.webp` LÂNGĂ original
   (originalele nu se ating). Testat: 1024 px WebP 42 KB → 2048 px AVIF 38 KB.
   Se descarcă DOAR la deschiderea lightbox-ului: galeria și LCP-ul nu se schimbă.

   Scrie și src/data/xlImages.ts (lista pozelor care au -xl + lățimea).
   Rulare: `node scripts/generate-xl-upscayl.mjs` (idempotent; cere
   /Applications/Upscayl.app). Poze noi sub 1400 px → rulezi din nou.
══════════════════════════════════════════════════ */
import sharp from 'sharp';
import { execFileSync } from 'child_process';
import { existsSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

const ROOT = process.cwd(), PUB = join(ROOT, 'public');
const UP = '/Applications/Upscayl.app/Contents/Resources';
const meta = {};
for (const m of readFileSync(join(ROOT, 'src/data/imageMeta.ts'), 'utf8').matchAll(/'([^']+)'\s*:\s*\[(\d+),\s*(\d+)\]/g)) meta[m[1]] = [+m[2], +m[3]];
/* TOATE pozele (cerut 2026-10-28: „cele mai calitative poze”): ținta = 2× originalul, plafonat la 2560 px;
   se face doar dacă iese mai mare decât cea mai mare variantă existentă (`-lg` sau originalul). */
const MAX_W = 2560;
const largestW = (k) => Math.max(meta[k][0], meta[k.replace(/\.webp$/, '-lg.webp')]?.[0] ?? 0);
const list = Object.keys(meta).filter((k) => !/-(sm|md|lg|\d+w)\.webp$/.test(k) && Math.min(meta[k][0] * 2, MAX_W) > largestW(k));
const tmp = mkdtempSync(join(tmpdir(), 'xl-'));
const out = {};
let i = 0, made = 0;
for (const rel of list) {
  i++;
  const w = Math.min(meta[rel][0] * 2, MAX_W);
  const avif = join(PUB, rel.replace(/\.webp$/, '-xl.avif')), webp = join(PUB, rel.replace(/\.webp$/, '-xl.webp'));
  if (!existsSync(avif) || !existsSync(webp)) {
    const big = join(tmp, `u${i}.png`);
    execFileSync(join(UP, 'bin/upscayl-bin'), ['-i', join(PUB, rel), '-o', big, '-s', '4', '-m', join(UP, 'models'), '-n', 'high-fidelity-4x', '-f', 'png'], { stdio: 'ignore' });
    await sharp(big).resize({ width: w, kernel: 'lanczos3' }).avif({ quality: 50, effort: 4 }).toFile(avif);
    await sharp(big).resize({ width: w, kernel: 'lanczos3' }).webp({ quality: 74 }).toFile(webp);
    rmSync(big); made++;
    console.log(`${i}/${list.length} ${rel} → ${w}px`);
  }
  out[rel] = w;
}
rmSync(tmp, { recursive: true, force: true });
writeFileSync(join(ROOT, 'src/data/xlImages.ts'),
  `/* GENERAT de scripts/generate-xl-upscayl.mjs — nu edita manual.\n   Pozele de portofoliu care au variantă „-xl” (mărită 2× cu Upscayl) pentru lightbox: cale → lățime. */\nexport const XL_IMAGES: Record<string, number> = ${JSON.stringify(out, null, 2)};\n`);
console.log(`gata: ${made} create, ${list.length} în listă`);
