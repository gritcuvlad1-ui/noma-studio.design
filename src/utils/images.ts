import { IMAGE_META } from '../data/imageMeta';
import { XL_IMAGES } from '../data/xlImages';
import { HERO_IMAGES } from '../data/heroImages';
import { HERO_MOBILE } from '../data/heroMobile';

/* ═══════════════════════════════════════════════════════════════
   SRCSET CU LĂȚIMI REALE

   Codul declara înainte `<original> 1920w` pentru toate pozele, dar doar
   66 din 260 chiar au 1920px — restul sunt între 1024 și 1900. Browserul
   alege varianta comparând lățimile din `srcSet` cu ce-i trebuie
   (`sizes` × devicePixelRatio); dacă lățimile mint, alege greșit:
   pe telefon descărca originalul mare degeaba (poza principală apărea cu
   întârziere), iar pe desktop întindea o poză de 1280px peste 2000px.

   Aici lățimile vin din manifestul generat de
   `scripts/generate-image-manifest.mjs`, care le citește din fișierele
   reale. Variantele disponibile, în ordine: -sm (900px), -md (1400px),
   original, -lg (1920px, doar hero-uri upscalate).
═══════════════════════════════════════════════════════════════ */

const VARIANT_SUFFIXES = ['-sm', '-md', '-lg'] as const;

/** '/a/b.webp' + 'sm' → '/a/b-sm.webp' */
function variantPath(src: string, suffix: string): string {
  return src.replace(/\.webp$/i, `${suffix}.webp`);
}

/** Lățimea reală a unei variante, sau 0 dacă fișierul nu există. */
function widthOf(path: string): number {
  return IMAGE_META[path]?.[0] ?? 0;
}

/**
 * Toate variantele existente ale unei imagini, ca `srcSet`, cu lățimile
 * REALE citite din manifest. Duplicatele de lățime sunt eliminate (o poză
 * de 1024px are `-sm` la 900 și originalul la 1024 — ambele utile; dar
 * dacă `-md` ar ieși identic cu originalul, a doua intrare n-ar ajuta pe
 * nimeni și doar ar încurca algoritmul de selecție al browserului).
 */
export function buildSrcSet(src: string, withThumbs = false, format: 'webp' | 'avif' = 'webp'): string {
  const seen = new Set<number>();
  const parts: string[] = [];

  const push = (path: string) => {
    const w = widthOf(path);
    if (!w || seen.has(w)) return;
    seen.add(w);
    /* 2026-09-14 (raportat: „srcset invalid, mii de warning-uri în consolă"):
       câteva fișiere din portofoliu au spații în nume (ex. „1 copy 2.webp",
       rămase de la duplicarea lor pe disk) — un spațiu NEENCODAT într-un
       candidat de `srcset` e delimitator de descriptor pentru parser, deci
       browserul rupe URL-ul la fiecare spațiu și aruncă bucățile ca și
       candidați invalizi. `encodeURI` (NU encodeURIComponent — păstrează
       `/`) rezolvă asta la sursă, indiferent câte fișiere au nume murdare. */
    /* AVIF (2026-10-27): același nume, extensia .avif, EXACT aceleași lățimi
       (scripts/generate-portfolio-avif.mjs) — `sizes` rămâne valabil. */
    const out = format === 'avif' ? path.replace(/\.webp$/i, '.avif') : path;
    parts.push(`${encodeURI(out)} ${w}w`);
  };

  /* Miniaturile (320/480/640px) DOAR unde apelantul dă un `sizes` exact
     (galeria de pe pagina unui proiect). Peste tot în rest `sizes` e
     aproximativ, iar o variantă prea mică ar ieși moale. */
  if (withThumbs) {
    push(variantPath(src, '-320w'));
    push(variantPath(src, '-480w'));
    push(variantPath(src, '-640w'));
  }
  push(variantPath(src, '-sm'));
  push(variantPath(src, '-md'));
  push(src);
  push(variantPath(src, '-lg'));

  /* Variante MARI (2026-11-02, „pozele principale par pixelate”): coperțile și pozele de sus din HERO_IMAGES
     (scripts/generate-hero-images.mjs: Upscayl 4× + micșorare, 960…2880px) intră în ACELAȘI srcset, deci cardurile
     din listă și hero-ul proiectului cer singure varianta potrivită ecranului Retina. Înainte, sub `-lg` (720–1440px),
     browserul întindea poza: card de 599px pe Retina cerea 1198px și primea 720px; pe telefon cerea 990px și primea 390px. */
  const big = HERO_IMAGES[src];
  if (big) {
    const base = src.replace(/\.webp$/i, '');
    for (const w of big.land) {
      // la aceeași lățime, varianta Upscayl o înlocuiește pe cea veche (o simplă mărire a originalului)
      const same = parts.findIndex((x) => x.endsWith(` ${w}w`));
      if (same >= 0) parts.splice(same, 1);
      seen.add(w);
      parts.push(`${encodeURI(`${base}-hero-${w}.${format === 'avif' ? 'avif' : 'webp'}`)} ${w}w`);
    }
  }

  // ordonat crescător după lățime — nu e cerut de spec, dar face
  // atributul lizibil la inspecție în DevTools
  parts.sort((a, b) => parseInt(a.split(' ').pop()!) - parseInt(b.split(' ').pop()!));

  return parts.join(', ');
}

/**
 * `src`-ul de bază (fallback pentru browsere fără `srcSet`, și punctul de
 * plecare al selecției): cea mai mică variantă existentă. Browserele
 * moderne folosesc `srcSet`, deci asta rămâne doar plasă de siguranță.
 */
/**
 * Descarcă din timp o poză de portofoliu EXACT cum o va cere <PortfolioPicture>
 * (același <source> AVIF + același srcset/sizes, într-un <picture> detașat),
 * ca la afișare să fie deja în cache. Merge și pe Safari, care nu știe
 * `<link rel=prefetch>`. Prioritate mică: nu concurează cu pagina curentă.
 */
export function warmPicture(src: string, sizes: string, withThumbs = false, priority: 'low' | 'high' = 'low'): HTMLImageElement {
  const pic = document.createElement('picture');
  const source = document.createElement('source');
  source.type = 'image/avif';
  source.sizes = sizes;
  source.srcset = buildSrcSet(src, withThumbs, 'avif');
  pic.appendChild(source);
  const img = new Image();
  (img as unknown as { fetchPriority: string }).fetchPriority = priority;
  pic.appendChild(img);
  img.sizes = sizes;
  img.srcset = buildSrcSet(src, withThumbs);
  img.src = smallestSrc(src);
  return img;
}

/* Oprește o preîncărcare încă în curs (eliberează conexiunea pentru pozele care chiar se văd). */
export function cancelWarm(img: HTMLImageElement): void {
  if (img.complete) return;
  const source = img.parentElement?.querySelector('source');
  if (source) source.srcset = '';
  img.srcset = '';
  img.removeAttribute('src');
}

/** Calea AVIF a unui WebP din portofoliu (același nume, altă extensie). */
export function avifOf(path: string): string {
  return path.replace(/\.webp$/i, '.avif');
}

/** AVIF-ul unui WebP din portofoliu, sau null dacă poza nu e în manifest
    (ex. cover din admin) și deci n-are AVIF generat. */
export function avifOfOriginal(path: string): string | null {
  return IMAGE_META[path] && /\.webp$/i.test(path) ? encodeURI(avifOf(path)) : null;
}

export function smallestSrc(src: string): string {
  const sm = variantPath(src, '-sm');
  return encodeURI(widthOf(sm) ? sm : src);
}

/* Lightbox (2026-10-28): pozele sub 1400 px au o variantă „-xl” mărită 2× cu
   Upscayl (scripts/generate-xl-upscayl.mjs). Lightbox-ul e un singur motion.img
   (animație + swipe), fără <picture>, deci formatul îl alegem aici: AVIF dacă
   browserul îl decodează (test o singură dată, la încărcarea modulului), altfel
   WebP. Fișierul se cere doar la deschiderea lightbox-ului. */
let avifOk = false;
if (typeof window !== 'undefined') {
  const t = new Image();
  t.onload = () => { avifOk = t.width > 0; };
  t.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A=';
}
/* 2026-12-17, Vlad (telefon): „foarte greu se încarcă pozele de pe fiecare proiect”. Măsurat la 4 Mbps: grila e ușoară (11 KB pe poză), dar poza
   mărită cerea mereu cea mai mare variantă, iar unde nu exista „-xl” lua originalul WebP: 300–480 KB și 0,7–1 s la fiecare poză, pe un ecran de
   390 px. Acum:
   1) se alege cea mai mică variantă care acoperă ecranul (`needPx` = lățimea ecranului × densitatea de pixeli); dacă niciuna nu ajunge, cea mai mare;
   2) AVIF la toate variantele, nu doar la „-xl” (fiecare WebP din portofoliu are geamăn AVIF, verificat pe cele 4090 de fișiere din manifest);
      browserele fără AVIF primesc WebP, ca înainte.
   Pe desktop mare alegerea rămâne cea de dinainte (cea mai mare variantă), doar în AVIF. */
export function lightboxSrc(src: string, needPx = Infinity): string {
  if (!IMAGE_META[src]) return largestSrc(src); /* poză din afara manifestului (ex. cover din admin): fără variante */
  const cands: Array<[string, number]> = [];
  for (const suf of ['-sm', '-md', '', '-lg']) {
    const p = suf ? variantPath(src, suf) : src;
    const w = widthOf(p);
    if (w) cands.push([p, w]);
  }
  if (XL_IMAGES[src]) cands.push([variantPath(src, '-xl'), XL_IMAGES[src]]);
  cands.sort((x, y) => x[1] - y[1]);
  const pick = (cands.find(([, w]) => w >= needPx) ?? cands[cands.length - 1])[0];
  return encodeURI(avifOk ? avifOf(pick) : pick);
}

/** Câți pixeli reali are de umplut poza mărită pe ecranul curent (lățime × densitate, cel mult 3×). */
export function lightboxNeedPx(): number {
  if (typeof window === 'undefined') return Infinity;
  return Math.ceil(window.innerWidth * Math.min(window.devicePixelRatio || 1, 3));
}

/**
 * Cea mai MARE variantă existentă — pentru lightbox/fullscreen, unde poza
 * chiar umple ecranul și orice pixel în plus se vede.
 */
export function largestSrc(src: string): string {
  const lg = variantPath(src, '-lg');
  return encodeURI(widthOf(lg) > widthOf(src) ? lg : src);
}

/**
 * `aspect-ratio` real al sursei, ca elementul să-și rezerve spațiul exact
 * înainte să se încarce poza (fără salt de layout).
 */
export function aspectOf(src: string): number | undefined {
  const m = IMAGE_META[src];
  return m ? m[0] / m[1] : undefined;
}

export { VARIANT_SUFFIXES };

/* Lățimea REALĂ a banerului din HeroProjectSlider, ca browserul să aleagă
   varianta corectă din `srcSet` (oglindește regulile din
   HeroProjectSlider.module.css: `calc(100% - 48px)` cu plafon 760px, `- 24px`
   sub 768px, `- 16px` sub 480px). Partajat între slider (cererea reală a pozei)
   și Home (preload-ul din <head>): trebuie să fie IDENTIC în ambele locuri,
   altfel browserul descarcă poza de două ori. */
export const HERO_SIZES = '100vw'; /* 2026-10-30: slider pe TOT ecranul (era card de max 760px, vezi HeroProjectSlider.module.css) */


/* ═══ SLIDERUL DE PE TOT ECRANUL (2026-10-30) ═══
   Coperțile din HERO_IMAGES (scripts/generate-hero-images.mjs) au variante
   proprii. `sizes` spune lățimea REALĂ a pozei pe ecran: cu object-fit: cover
   pe un ecran mai îngust decât poza, poza se scalează după ÎNĂLȚIME, deci
   lățimea ei e 100vh × proporția, nu 100vw (înainte, pe telefon, browserul
   alegea o variantă de ~2,5 ori prea mică și poza ieșea moale).
   Pe ecran în portret mai îngust de 3:5 se folosește tăietura 3:5 din centru:
   exact fâșia vizibilă, fără pixelii laterali tăiați oricum. */
export type HeroSourceSet = {
  sources: { media?: string; type: string; srcSet: string; sizes: string }[];
  img: { src: string; srcSet: string; sizes: string };
};
const HERO_PORTRAIT = '(max-aspect-ratio: 3/5)';
export function heroSources(src: string): HeroSourceSet | null {
  const h = HERO_IMAGES[src];
  /* 2026-11-05, cerut: pe telefon în portret, sliderul arată o randare VERTICALĂ aleasă pentru proiect
     (scripts/generate-hero-mobile.mjs), nu fâșia din mijloc a pozei late. Desktopul rămâne exact cum era. */
  const m = HERO_MOBILE[src];
  if (!h && !m) return null;
  const portSizes = 'calc(100vh * 0.6)';
  const mobile = (ext: string) => (m ? m.widths.map((w) => `${encodeURI(`${m.base}-heroM-${w}.${ext}`)} ${w}w`).join(', ') : '');
  const sources: HeroSourceSet['sources'] = m
    ? [
        { media: HERO_PORTRAIT, type: 'image/avif', srcSet: mobile('avif'), sizes: portSizes },
        { media: HERO_PORTRAIT, type: 'image/webp', srcSet: mobile('webp'), sizes: portSizes },
      ]
    : [];
  if (!h) {
    // coperțile fără variante „-hero”: pe desktop aceleași surse ca <PortfolioPicture>
    sources.push({ type: 'image/avif', srcSet: buildSrcSet(src, false, 'avif'), sizes: HERO_SIZES });
    return { sources, img: { src: smallestSrc(src), srcSet: buildSrcSet(src), sizes: HERO_SIZES } };
  }
  const base = src.replace(/\.webp$/i, '');
  const set = (kind: string, widths: number[], ext: string) =>
    widths.map((w) => `${encodeURI(`${base}-${kind}-${w}.${ext}`)} ${w}w`).join(', ');
  const landSizes = `(max-aspect-ratio: ${Math.round(h.ratio * 1000)}/1000) calc(100vh * ${h.ratio}), 100vw`;
  if (!m && h.port.length) {
    sources.push(
      { media: HERO_PORTRAIT, type: 'image/avif', srcSet: set('heroP', h.port, 'avif'), sizes: portSizes },
      { media: HERO_PORTRAIT, type: 'image/webp', srcSet: set('heroP', h.port, 'webp'), sizes: portSizes },
    );
  }
  sources.push({ type: 'image/avif', srcSet: set('hero', h.land, 'avif'), sizes: landSizes });
  return {
    sources,
    img: { src: encodeURI(`${base}-hero-${h.land[0]}.webp`), srcSet: set('hero', h.land, 'webp'), sizes: landSizes },
  };
}

/* Poza mărită, pregătită dinainte (2026-12-17, același mesaj al lui Vlad): cât te uiți la o poză se descarcă și vecinele ei, iar poza atinsă
   pornește de la atingere, nu de la ridicarea degetului. Fiecare adresă se cere o singură dată (`warmed`); referințele se păstrează ca
   browserul să nu abandoneze descărcarea. */
const warmed = new Map<string, HTMLImageElement>();
export function warmLightbox(src: string | undefined): void {
  if (!src || typeof window === 'undefined') return;
  const url = lightboxSrc(src, lightboxNeedPx());
  if (warmed.has(url)) return;
  const img = new Image();
  img.decoding = 'async';
  img.src = url;
  warmed.set(url, img);
}
