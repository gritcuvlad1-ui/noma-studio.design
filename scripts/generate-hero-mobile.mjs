/* ═════════════════════════════════════════════════
   POZE VERTICALE PENTRU SLIDERUL DE PE TELEFON (adăugat 2026-11-05, cerut de Vlad)

   Pe telefon în portret, sliderul din homepage arată o randare verticală aleasă pentru fiecare proiect, nu fâșia din
   mijlocul pozei late de pe desktop. Desktopul rămâne neschimbat. Lista: PICKS (coperta de pe desktop → poza verticală).
   Pentru fiecare: Upscayl 4× (high-fidelity-4x, ca generate-hero-images.mjs), tăietură 3:5 din centru, apoi
   `<nume>-heroM-<w>.avif/.webp`, w ∈ 720/1080/1440/1560 (telefon 390×844 @3× cere ~1519 px). AVIF q46 effort 9, WebP q80.
   Scrie src/data/heroMobile.ts. Rulare: `node scripts/generate-hero-mobile.mjs` (reluabil; cere /Applications/Upscayl.app).
   Proiect nou în slider: adaugi rândul în PICKS și rulezi din nou. Dacă nu există poză verticală (Pegas), se folosește
   centrul unei poze late, cu subiectul la mijloc.
══════════════════════════════════════════════════ */
import sharp from 'sharp';
import { execFileSync } from 'child_process';
import { existsSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

const PUB = join(process.cwd(), 'public');
const UP = '/Applications/Upscayl.app/Contents/Resources';
const PICKS = {
  "/portofoliu-studio/IMG_3235.webp": "/portofoliu-studio/IMG_3223.webp",
  "/portofoliu-studio2/IMG_2619.webp": "/portofoliu-studio2/IMG_2657.webp",
  "/portofoliu-studio2/IMG_2636.webp": "/portofoliu-studio2/IMG_2657.webp",
  "/portofoliu-studio3/IMG_1837.webp": "/portofoliu-studio3/IMG_1843.webp",
  "/portofoliu-studio4/IMG_6026.webp": "/portofoliu-studio4/IMG_6014.webp",
  "/portofoliu-studio5/IMG_4316.webp": "/portofoliu-studio5/IMG_4339.webp",
  "/portofoliu-studio6/6 copy.webp": "/portofoliu-studio6/6.webp",
  "/portofoliu-studio7/3 copy 5.webp": "/portofoliu-studio7/3.webp",
  "/portofoliu-studio8/vfdf.webp": "/portofoliu-studio8/41.webp",
  "/portofoliu-studio9/img_4029.webp": "/portofoliu-studio9/img_4002.webp",
  "/portofoliu-studio9/img_4355.webp": "/portofoliu-studio9/img_4002.webp",
  "/portofoliu-studio10/img_4627.webp": "/portofoliu-studio10/img_4633.webp",
  "/portofoliu-studio11/img_8473.webp": "/portofoliu-studio11/img_8473.webp",
  "/portofoliu-studio12/img_8783.webp": "/portofoliu-studio12/img_8806.webp",
  "/portofoliu-studio12/img_8786.webp": "/portofoliu-studio12/img_8806.webp",
  "/portofoliu-studio13/sg-29.webp": "/portofoliu-studio13/sg-25.webp",
  "/portofoliu-studio8/rerf.webp": "/portofoliu-studio8/rerf.webp"
};
/* Centrul tăieturii pe orizontală (0..1), când mijlocul pozei nu e partea relevantă. rerf (Hyth, 2026-11-10): lustra,
   aplica, tabloul întreg și canapeaua; la centru exact tabloul ieșea tăiat în două. */
const FOCUS_X = { "/portofoliu-studio8/rerf.webp": 0.545 };
const WIDTHS = [720, 1080, 1440, 1560];
const RATIO = 3 / 5;
/* q46: pe telefon, comparat pe poza cu cele mai multe texturi (IMG_3223): identic cu ochiul față de q58, 230 → ~145 KB. E prima poză de pe pagină. */
const AVIF = { quality: 46, effort: 9 };
const WEBP = { quality: 80, effort: 6 };
const cache = join(tmpdir(), 'noma-hero-upscayl');
mkdirSync(cache, { recursive: true });

const data = Object.fromEntries(Object.entries(PICKS).map(([cover, pick]) => [cover, { base: pick.replace(/\.webp$/, ''), widths: WIDTHS }]));
writeFileSync(join(process.cwd(), 'src/data/heroMobile.ts'),
  `/* GENERAT de scripts/generate-hero-mobile.mjs — nu edita manual.\n   Coperta din sliderul de pe desktop → randarea verticală afișată pe telefon în portret (variante „-heroM-<w>”). */\nexport const HERO_MOBILE: Record<string, { base: string; widths: number[] }> = ${JSON.stringify(data, null, 2)};\n`);

for (const pick of Object.values(PICKS)) {
  const base = pick.replace(/\.webp$/, '');
  const files = WIDTHS.flatMap((w) => [`${base}-heroM-${w}.avif`, `${base}-heroM-${w}.webp`]).map((f) => join(PUB, f));
  if (files.every(existsSync)) continue;
  const big = join(cache, `${base.replace(/[^\w]+/g, '_')}.png`);
  if (!existsSync(big)) {
    execFileSync(join(UP, 'bin/upscayl-bin'), ['-i', join(PUB, pick), '-o', big, '-s', '4', '-m', join(UP, 'models'), '-n', 'high-fidelity-4x', '-f', 'png'], { stdio: 'ignore' });
  }
  const m = await sharp(big).metadata();
  const cw = Math.min(m.width, Math.round(m.height * RATIO));
  const ch = Math.min(m.height, Math.round(cw / RATIO));
  const fx = FOCUS_X[pick] ?? 0.5;
  const crop = await sharp(big).extract({ left: Math.max(0, Math.min(m.width - cw, Math.round(m.width * fx - cw / 2))), top: Math.round((m.height - ch) / 2), width: cw, height: ch }).png().toBuffer();
  for (const w of WIDTHS) {
    const img = sharp(crop).resize({ width: w, kernel: 'lanczos3' });
    await img.clone().avif(AVIF).toFile(join(PUB, `${base}-heroM-${w}.avif`));
    await img.clone().webp(WEBP).toFile(join(PUB, `${base}-heroM-${w}.webp`));
  }
  console.log(pick, 'gata', Math.round(sizeOf(join(PUB, `${base}-heroM-1560.avif`)) / 1024), 'KB (1560 AVIF)');
}
function sizeOf(f) { return Number(execFileSync('stat', ['-f', '%z', f]).toString()); }
console.log('toate gata');
