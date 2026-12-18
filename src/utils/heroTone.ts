/* Culoarea navbarului adaptiv după ce e SUB fiecare element (2026-10-31, cerut de Vlad).
   Navbarul are `mix-blend-mode: difference` (ca pe productionportugal.com): pe ecran iese
   |culoare − fundal|. Pe zone închise rămâne alb ⇒ nuanțele inițiale ale efectului; pe zone
   deschise albul ieșea gri-albăstrui, greu de citit, deci acolo îi dăm culoarea care, prin
   același amestec, iese kaki-ul NOMA (`--tone-ink` = fundal − kaki).

   La început citea doar poza sliderului; acum navbarul e adaptiv peste tot (orice pagină,
   orice scroll), deci sub fiecare link/logo/buton căutăm ce e afișat de fapt
   (`elementsFromPoint`): o poză sau un clip ⇒ pixelii lor din zona elementului; altfel
   primul fundal colorat; altfel fundalul paginii. Sliderul anunță slide-ul nou cu
   `hps-slide-shown` (navbarul recitește după ce poza nouă a început să se vadă). */

export const HERO_SLIDE_EVENT = 'hps-slide-shown';

export function announceHeroSlide(img: HTMLImageElement) {
  window.dispatchEvent(new CustomEvent(HERO_SLIDE_EVENT, { detail: img }));
}

export type RGB = [number, number, number];

const SAMPLE_W = 192;
/* Prag de „deschis”: peste el, verde; sub el, alb (nuanțele inițiale ale amestecului).
   Măsurat 10-31: la 0.32 aproape tot navbarul ieșea verde (și pe lemn), la 0.58 tonurile
   medii (perete gri ~0.50) rămâneau albe, iar albul inversat pe gri mediu iese tot gri
   mediu, deci textul dispărea. 0.45: lemnul și zonele închise (≤ ~0.40) păstrează
   nuanțele inițiale, pereții și tonurile medii iau verde. */
/* 2026-11-23, „în a doua secțiune trebuie să fie bej, fiindcă fundalul e verde, și invers”: verdele secțiunii „Cine suntem noi” (#76714f) are luminanța
   0,438, adică EXACT în banda de histerezis a pragului vechi 0,45 (0,40–0,50): rămânea pe ce ton avea înainte, deci uneori kaki peste verde (invizibil) și apoi
   bej „deodată”. Pragul 0,58 (histerezis 0,53–0,63) pune verdele sigur pe „închis” (bej) și fondurile crem (0,87) sigur pe „deschis” (kaki). */
export const LIGHT_ABOVE = 0.58;
const KAKI = [0x62, 0x60, 0x3c]; // #62603c, verdele NOMA (lupa, cursorul)
const PAGE_BG: RGB = [0xe8, 0xdc, 0xc0]; // fondul site-ului (#e8dcc0), dacă nu găsim altceva

// poze micșorate, ținute minte (recitirea la scroll costă doar getImageData pe zone mici)
const imgCache = new Map<string, CanvasRenderingContext2D | null | 'pending'>();

/* 2026-11-20: CLIPURILE. Înainte, pentru un <video> se crea un canvas NOU și se făcea drawImage + getImageData (citire GPU → CPU) la fiecare element al barei și la
   fiecare cadru de derulare: cât timp clipul de pe /renovare trecea pe sub navbar, cadrele ieșeau de 50–200 ms (măsurat în Chrome real, build de producție:
   fără <video> în pagină 0 cadre lente, cu el ~35 din 230; `visibility:hidden` pe clip le scotea complet). Acum: un singur canvas ținut minte pe fiecare video,
   redesenat cel mult o dată la 300 ms (clipul se schimbă încet față de nevoia barei); între redesenări se citesc doar pixelii din canvasul deja făcut. */
const VIDEO_REDRAW_MS = 300;
const videoCache = new WeakMap<HTMLVideoElement, { ctx: CanvasRenderingContext2D | null; t: number }>();

function mediaCtx(el: HTMLImageElement | HTMLVideoElement, w: number, h: number) {
  const isVideo = el instanceof HTMLVideoElement;
  if (isVideo) {
    const now = performance.now();
    const hit = videoCache.get(el);
    if (hit && (now - hit.t < VIDEO_REDRAW_MS || !hit.ctx)) return hit.ctx;
    const ctx = hit?.ctx ?? (() => {
      const canvas = document.createElement('canvas');
      canvas.width = SAMPLE_W;
      canvas.height = Math.max(1, Math.round((SAMPLE_W * h) / w));
      return canvas.getContext('2d', { willReadFrequently: true });
    })();
    let ok: CanvasRenderingContext2D | null = null;
    if (ctx) {
      try {
        ctx.drawImage(el, 0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.getImageData(0, 0, 1, 1); // video de pe alt domeniu ⇒ aruncă aici
        ok = ctx;
      } catch {
        ok = null;
      }
    }
    videoCache.set(el, { ctx: ok, t: now });
    return ok;
  }
  const key = (el as HTMLImageElement).currentSrc;
  const hit = imgCache.get(key);
  if (hit !== undefined) return hit === 'pending' ? null : hit;
  const canvas = document.createElement('canvas');
  canvas.width = SAMPLE_W;
  canvas.height = Math.max(1, Math.round((SAMPLE_W * h) / w));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const fill = (src: CanvasImageSource): CanvasRenderingContext2D | null => {
    if (!ctx) return null;
    try {
      ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
      ctx.getImageData(0, 0, 1, 1); // poză de pe alt domeniu ⇒ aruncă aici
      return ctx;
    } catch {
      return null;
    }
  };
  if (imgCache.size > 24) for (const [k, v] of imgCache) if (v !== 'pending') imgCache.delete(k);
  /* 2026-12-18 („la primul scroll am un lag”): drawImage dintr-o poză de 2880 px urmat de getImageData decoda poza ÎNTREAGĂ pe firul
     principal: 66–71 ms blocați la FIECARE slide nou al sliderului (o dată la 4 s, măsurat în Chrome), deci oricând derulai atunci, sacada.
     Acum micșorarea o face decodorul browserului, în afara firului principal (createImageBitmap, aceeași rețetă ca pastila de pe /curs);
     până e gata, poza „nu se poate citi încă” (null): bara citește fondul de sub ea, iar sliderul așteaptă cu `mediaReady`. */
  /* Din Blob, nu din <img>: profilul CPU (build de producție) a arătat că createImageBitmap(<img>) tot pe firul principal decodează
     (111 ms); dintr-un Blob, Chrome decodează pe alt fir. Fișierul vine din cache-ul HTTP (aceeași adresă ca poza afișată). */
  if (typeof createImageBitmap === 'function' && typeof fetch === 'function' && key) {
    imgCache.set(key, 'pending');
    fetch(key)
      .then((res) => (res.ok ? res.blob() : Promise.reject(new Error(String(res.status)))))
      .then((blob) => createImageBitmap(blob, { resizeWidth: canvas.width, resizeHeight: canvas.height, resizeQuality: 'high' }))
      .then((bmp) => { imgCache.set(key, fill(bmp)); bmp.close(); })
      .catch(() => { imgCache.set(key, fill(el)); }); // de rezervă: citirea veche, pe loc
    return null;
  }
  const ok = fill(el);
  imgCache.set(key, ok);
  return ok;
}

/* Poza se poate citi acum? `false` = decodarea din fundal încă lucrează (o pornește dacă nu a pornit); `true` = gata, sau nu se poate
   citi deloc (alt domeniu), caz în care cine întreabă trece pe culoarea de rezervă, ca înainte. */
export function mediaReady(img: HTMLImageElement): boolean {
  if (!img.complete || !img.naturalWidth) return false;
  mediaCtx(img, img.naturalWidth, img.naturalHeight);
  return imgCache.get(img.currentSrc) !== 'pending';
}

/* media cu object-fit: cover (sliderul, pozele de proiect), contain sau întinse; se citește
   zona elementului din navbar, mapată pe pixelii pozei */
function sampleMedia(el: HTMLImageElement | HTMLVideoElement, r: DOMRect): RGB | null {
  const nw = el instanceof HTMLVideoElement ? el.videoWidth : el.naturalWidth;
  const nh = el instanceof HTMLVideoElement ? el.videoHeight : el.naturalHeight;
  if (!nw || !nh) return null;
  if (el instanceof HTMLImageElement && !el.complete) return null;
  if (el instanceof HTMLVideoElement && el.readyState < 2) return null;
  const ctx = mediaCtx(el, nw, nh);
  if (!ctx) return null;
  const box = el.getBoundingClientRect();
  const fit = getComputedStyle(el).objectFit;
  let cw = box.width;
  let ch = box.height;
  if (fit === 'cover' || fit === 'contain') {
    const scale = (fit === 'cover' ? Math.max : Math.min)(box.width / nw, box.height / nh);
    cw = nw * scale;
    ch = nh * scale;
  }
  const cx = box.left + (box.width - cw) / 2;
  const cy = box.top + (box.height - ch) / 2;
  const sw = ctx.canvas.width;
  const sh = ctx.canvas.height;
  const kx = sw / cw;
  const ky = sh / ch;
  const x0 = Math.max(0, Math.floor((r.left - cx) * kx));
  const y0 = Math.max(0, Math.floor((r.top - cy) * ky));
  const x1 = Math.min(sw, Math.ceil((r.right - cx) * kx));
  const y1 = Math.min(sh, Math.ceil((r.bottom - cy) * ky));
  if (x1 <= x0 || y1 <= y0) return null;
  const d = ctx.getImageData(x0, y0, x1 - x0, y1 - y0).data;
  let rr = 0, gg = 0, bb = 0;
  for (let i = 0; i < d.length; i += 4) {
    rr += d[i];
    gg += d[i + 1];
    bb += d[i + 2];
  }
  const n = d.length / 4;
  return [rr / n, gg / n, bb / n];
}

export function solidBg(el: Element): RGB | null {
  const cs = getComputedStyle(el);
  if (Number(cs.opacity) < 0.5) return null; // strat ascuns (ex. vălul de hover al pozelor)
  const m = cs.backgroundColor.match(/[\d.]+/g);
  if (!m || m.length < 3) return null;
  const a = m.length > 3 ? Number(m[3]) : 1;
  return a >= 0.5 ? [Number(m[0]), Number(m[1]), Number(m[2])] : null;
}

/* 2026-11-23, „când cade navbarul de sus, uneori cade verde și se face deodată albul”: la derulare în jos bara se ascunde în sus (`.nav-hidden`, translateY),
   iar citirea tonului se făcea la poziția ei de ACUM, deasupra ecranului: sub un punct din afara paginii nu e nimic, deci ieșea fondul implicit (crem =
   „deschis” = kaki). Când bara cobora la loc, apărea o clipă kaki, apoi, după recitire, bej „deodată”. Acum citirea se face la poziția pe care bara o va avea
   când e vizibilă (se scade deplasarea curentă din transform). */
export function barShiftY(header: HTMLElement): number {
  const t = getComputedStyle(header).transform;
  if (!t || t === 'none') return 0;
  try {
    return new DOMMatrix(t).m42;
  } catch {
    return 0;
  }
}

export function colorUnder(rIn: DOMRect, header: HTMLElement): RGB {
  const dy = barShiftY(header);
  const r = dy ? new DOMRect(rIn.left, rIn.top - dy, rIn.width, rIn.height) : rIn;
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  for (const n of document.elementsFromPoint(x, y)) {
    if (header.contains(n)) continue;
    if (n instanceof HTMLImageElement || n instanceof HTMLVideoElement) {
      const c = sampleMedia(n, r);
      if (c) return c;
      continue;
    }
    const c = solidBg(n);
    if (c) return c;
  }
  return PAGE_BG;
}

/* `skip` = elementul propriu (navbarul, legenda sliderului) care nu se citește pe sine;
   `adjust` = corecție pentru straturi pe care citirea nu le vede (ex. voalul în degradeu
   de peste pozele sliderului, desenat cu background-image). */
/* 2026-12-18 („la homepage, la primul scroll, am un lag când trec de prima secțiune”): DOAR citește și întoarce rezultatul, nu scrie nimic.
   Înainte scria `data-tone` și `--tone-ink` pe fiecare element între două citiri, iar fiecare citire următoare (`elementsFromPoint`) forța
   browserul să recalculeze stilul întregii pagini. Măsurat în Chrome real: 10–16 ms pe apel, ~110 ms într-un singur cadru, cât intră a doua
   secțiune (aburul și decupajul pozei fac recalcularea scumpă). Acum: toate citirile întâi, scrierile o singură dată, cu `applyTones`. */
export type ToneRead = { el: HTMLElement; light: boolean; ink: string | null };

export function readTones(
  skip: HTMLElement,
  targets: HTMLElement[],
  adjust?: (rgb: RGB, r: DOMRect) => RGB,
): ToneRead[] {
  const out: ToneRead[] = [];
  for (const el of targets) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const raw = colorUnder(r, skip);
    const [cr, cg, cb] = adjust ? adjust(raw, r) : raw;
    /* marjă ±0.05 în jurul pragului: un element la limită nu mai sare înainte-înapoi la
       fiecare recitire (zoom-ul lent schimbă puțin fondul); pe navbarul cu litere cu ramă
       fiecare salt schimba corpul și conturul literelor (raportat 10-31: „se îngroașă”) */
    const lum = (0.2126 * cr + 0.7152 * cg + 0.0722 * cb) / 255;
    const light = lum > (el.dataset.tone === 'light' ? LIGHT_ABOVE - 0.05 : LIGHT_ABOVE + 0.05);
    let ink: string | null = null;
    if (light) {
      const c = [cr - KAKI[0], cg - KAKI[1], cb - KAKI[2]].map((v) => Math.max(0, Math.round(v)));
      ink = `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
    }
    out.push({ el, light, ink });
  }
  return out;
}

/* Scrie culoarea de text calculată de `readTones` (tonul îl scrie cine o cheamă, după ce l-a corectat). */
export function applyToneInk(reads: ToneRead[]) {
  for (const { el, ink } of reads) {
    if (ink) el.style.setProperty('--tone-ink', ink);
    else el.style.removeProperty('--tone-ink');
  }
}

/* ── Culoarea proiectului (titlurile de pe slider, 2026-10-31, cerut: „în proiect aveam
   culoare dominantă verde, titlul să fie un verde asemănător, în stilul nostru”) ── */

const hueCache = new Map<string, { h: number; accent: boolean }>();

/* Nuanța proiectului. Lemnul, bejul și maro-ul (nuanțe calde, 340°–55°) apar în TOATE
   proiectele, deci nu spun nimic despre proiect: dacă poza are o culoare distinctă (verde,
   albastru...) pe măcar 3% din suprafața colorată, titlul ia acea culoare; altfel, media
   nuanțelor calde. Măsurat pe cele 7 coperte (10-31): Casa Avangarde, cu peretele salvie,
   are 7.1% la ~61° (verde-oliv), celelalte sub 1.1%. Pixelii aproape gri (s < .05), negri sau
   albi nu contează; fiecare pixel cântărește cât saturația lui. */
const ACCENT_MIN = 0.03;
export function dominantHue(img: HTMLImageElement): { h: number; accent: boolean } | null {
  const key = img.currentSrc;
  if (hueCache.has(key)) return hueCache.get(key)!;
  if (!img.complete || !img.naturalWidth) return null;
  const ctx = mediaCtx(img, img.naturalWidth, img.naturalHeight);
  if (!ctx) return null;
  const d = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height).data;
  let total = 0;
  const warm = { x: 0, y: 0 };
  const acc = { x: 0, y: 0, w: 0 };
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const l = (max + min) / 2;
    const c = max - min;
    if (l < 0.12 || l > 0.93 || c === 0) continue;
    const sat = c / (1 - Math.abs(2 * l - 1));
    if (sat < 0.05) continue;
    let h = max === r ? ((g - b) / c) % 6 : max === g ? (b - r) / c + 2 : (r - g) / c + 4;
    h = (h * 60 + 360) % 360;
    const vx = Math.cos((h * Math.PI) / 180) * sat;
    const vy = Math.sin((h * Math.PI) / 180) * sat;
    total += sat;
    if (h < 55 || h > 340) { warm.x += vx; warm.y += vy; } else { acc.x += vx; acc.y += vy; acc.w += sat; }
  }
  const angle = (v: { x: number; y: number }) => ((Math.atan2(v.y, v.x) * 180) / Math.PI + 360) % 360;
  const accent = total > 0 && acc.w / total >= ACCENT_MIN;
  const res = total === 0 ? { h: 57, accent: false } : { h: accent ? angle(acc) : angle(warm), accent };
  hueCache.set(key, res);
  return res;
}

export function hslToRgb(h: number, s: number, l: number): RGB {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = h / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  const [r1, g1, b1] = hp < 1 ? [c, x, 0] : hp < 2 ? [x, c, 0] : hp < 3 ? [0, c, x] : hp < 4 ? [0, x, c] : hp < 5 ? [x, 0, c] : [c, 0, x];
  const m = l - c / 2;
  return [(r1 + m) * 255, (g1 + m) * 255, (b1 + m) * 255];
}

/* culoarea de dat unui element cu `difference` ca pe ecran să iasă `want` peste `bg`:
   |ink − bg| = want ⇒ ink = bg − want (fond mai deschis) sau bg + want (fond mai închis) */
export function inkFor(bg: RGB, want: RGB): string {
  const c = bg.map((b, i) => Math.round(Math.min(255, Math.max(0, b >= want[i] ? b - want[i] : b + want[i]))));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

export const luminance = ([r, g, b]: RGB) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
