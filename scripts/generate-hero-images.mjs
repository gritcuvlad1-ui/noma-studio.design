/* ═════════════════════════════════════════════════
   VARIANTE PENTRU SLIDERUL DE PE TOT ECRANUL (adăugat 2026-10-30)

   De ce: sliderul din homepage e acum pe tot ecranul (100vw × 100vh), dar
   variantele de portofoliu se opreau la 1920 px, iar pe un ecran Retina de
   1440 px trebuie ~2880 px. Pe telefon în portret se vede doar fâșia din
   mijloc (object-fit: cover), deci acolo descărcăm o TĂIETURĂ verticală, nu
   toată poza.

   Pentru fiecare copertă: Upscayl 4× (modelul high-fidelity-4x: comparat pe
   IMG_6026 cu ultrasharp și remacri, singurul fără puncte false pe lamelele de
   lemn), apoi micșorare lanczos3 la:
     - `<nume>-hero-<w>.avif/.webp`  poza întreagă, w ∈ LAND
     - `<nume>-heroP-<w>.avif/.webp` tăietura 3:5 din centru, w ∈ PORT
   AVIF q58 effort 9 (q50 netezea lamelele, q60 = identic cu referința),
   WebP q80 doar pentru browserele fără AVIF. Originalele nu se ating.

   Scrie src/data/heroImages.ts (cale → proporție + lățimile generate).
   Rulare: `node scripts/generate-hero-images.mjs` (reluabil: sare peste ce e
   gata; cere /Applications/Upscayl.app). Altă copertă pe slider → o adaugi în
   COVERS (lista din src/utils/projectCover.ts) și rulezi din nou.
══════════════════════════════════════════════════ */
import sharp from 'sharp';
import { execFileSync } from 'child_process';
import { existsSync, writeFileSync, mkdirSync, rmSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

const ROOT = process.cwd(), PUB = join(ROOT, 'public');
const UP = '/Applications/Upscayl.app/Contents/Resources';
const COVERS = [
  '/portofoliu-studio/IMG_3235.webp',
  '/portofoliu-studio2/IMG_2619.webp',
  '/portofoliu-studio3/IMG_1837.webp',
  '/portofoliu-studio4/IMG_6026.webp',
  '/portofoliu-studio5/IMG_4316.webp',
  '/portofoliu-studio6/6 copy.webp',
  '/portofoliu-studio7/3 copy 5.webp',
  '/portofoliu-studio13/sg-29.webp', // Satul German (2026-11-09): bucătărie + living + raft aprins într-un cadru lat
];
const EXTRA = [
  // pozele de SUS din pagina proiectului care nu sunt și coperta cardului (2026-11-02): doar poza întreagă, fără tăietură portret
  '/portofoliu-studio2/IMG_2634.webp',
  '/portofoliu-studio8/rerf.webp', // Hyth pe slider, desktop (2026-11-10, aleasă de Vlad): living cu lustră și tablou
  '/portofoliu-studio2/IMG_2636.webp', // Penthouse Noir pe slider, desktop (2026-11-10): dormitorul cu dressing de sticlă
  '/portofoliu-studio3/IMG_1816.webp',
  '/portofoliu-studio4/IMG_6028.webp',
  '/portofoliu-studio6/1.webp',
  '/portofoliu-studio7/1.webp',
  // bannerele refăcute 2026-11-05 (`heroImage` în projects.ts): cadre care țin la tăietura lată a bannerului
  '/portofoliu-studio4/IMG_6022.webp',
  '/portofoliu-studio8/vcdvfv.webp',
  '/portofoliu-studio9/img_4355.webp',
  '/portofoliu-studio11/img_8461.webp',
  '/portofoliu-studio12/img_8786.webp',
  '/portofoliu-studio11/img_8473.webp', // Măslina pe slider, desktop (2026-11-19): dormitorul cu tăblia verde
];
const LAND = [960, 1440, 1920, 2560, 2880];
// 1560: telefonul obișnuit (390×844 @3×) cere ~1519 px; fără ea lua 1800 (+25% KB)
const PORT = [720, 1080, 1440, 1560, 1800];
const PORT_RATIO = 3 / 5;
const AVIF = { quality: 58, effort: 9 };
const WEBP = { quality: 80, effort: 6 };

const cache = join(tmpdir(), 'noma-hero-upscayl');
mkdirSync(cache, { recursive: true });
const out = {};

for (const [rel, withPortrait] of [...COVERS.map((r) => [r, true]), ...EXTRA.map((r) => [r, false])]) {
  const src = join(PUB, rel);
  const base = rel.replace(/\.webp$/, '');
  const meta = await sharp(src).metadata();
  const land = LAND.filter((w) => w <= meta.width * 4);
  const port = !withPortrait ? [] : PORT.filter((w) => w <= Math.round(meta.height * 4 * PORT_RATIO));
  const files = [
    ...land.map((w) => `${base}-hero-${w}`),
    ...port.map((w) => `${base}-heroP-${w}`),
  ].flatMap((f) => [join(PUB, `${f}.avif`), join(PUB, `${f}.webp`)]);

  if (files.some((f) => !existsSync(f))) {
    const big = join(cache, `${base.replace(/[^\w]+/g, '_')}.png`);
    if (!existsSync(big)) {
      execFileSync(join(UP, 'bin/upscayl-bin'), ['-i', src, '-o', big, '-s', '4', '-m', join(UP, 'models'), '-n', 'high-fidelity-4x', '-f', 'png'], { stdio: 'ignore' });
    }
    const bm = await sharp(big).metadata();
    for (const w of land) {
      const img = sharp(big).resize({ width: w, kernel: 'lanczos3' });
      await img.clone().avif(AVIF).toFile(join(PUB, `${base}-hero-${w}.avif`));
      await img.clone().webp(WEBP).toFile(join(PUB, `${base}-hero-${w}.webp`));
    }
    const cw = Math.round(bm.height * PORT_RATIO);
    const crop = await sharp(big).extract({ left: Math.round((bm.width - cw) / 2), top: 0, width: cw, height: bm.height }).png().toBuffer();
    for (const w of port) {
      const img = sharp(crop).resize({ width: w, kernel: 'lanczos3' });
      await img.clone().avif(AVIF).toFile(join(PUB, `${base}-heroP-${w}.avif`));
      await img.clone().webp(WEBP).toFile(join(PUB, `${base}-heroP-${w}.webp`));
    }
    console.log(`${rel}: ${land.join('/')} + portret ${port.join('/')}`);
  }
  out[rel] = { ratio: +(meta.width / meta.height).toFixed(4), land, port };
}

writeFileSync(join(ROOT, 'src/data/heroImages.ts'),
  `/* GENERAT de scripts/generate-hero-images.mjs — nu edita manual.\n   Copertele sliderului de pe tot ecranul: proporția pozei + lățimile variantelor\n   „-hero-<w>” (poza întreagă) și „-heroP-<w>” (tăietura 3:5 pentru telefon în portret). */\nexport const HERO_IMAGES: Record<string, { ratio: number; land: number[]; port: number[] }> = ${JSON.stringify(out, null, 2)};\n`);
console.log('gata');
if (process.env.CLEAN) rmSync(cache, { recursive: true, force: true });
