import { useEffect, type RefObject } from 'react';

/* Efectul din bară (2026-11-04, cerut: „să se facă până la urmă, să nu se blocheze”, apoi „licărește”).
   O singură cronologie, ca pe giordanobetti.com. Până pe 2026-12-18: odată pornită, mergea până la capăt chiar dacă mouse-ul plecase,
   apoi se derula înapoi. Din 2026-12-18 (vezi RATE_IN mai jos): la mouse se întoarce pe loc când pleci; dacă mouse-ul revine între timp,
   continuă înainte din punctul în care e. Timpul e al nostru (requestAnimationFrame), nu al animațiilor browserului: cu Web Animations,
   la schimbarea sensului, efectul sărea o clipă în repaus și apoi revenea (prins pe cadre, 11-04), deci
   licărea. Delegare pe header: linkurile se recreează la schimbarea limbii. */

const DURATION = 600;
const SQUARE_DELAY = 90;
const TEXT_DELAY = 450;
const TOTAL = TEXT_DELAY + DURATION;
const TOUCH_DELAY = 100; // o atingere de scroll nu aprinde efectul
/* 2026-11-05, cerut: trecerea rapidă cu mouse-ul peste mai multe linkuri nu mai pornește efectul pe fiecare; pornește doar
   unde mouse-ul rămâne cel puțin atât (intenție). Odată pornit, merge până la capăt ca înainte. */
/* 2026-12-17, Vlad: „trebuie mai repede să se activeze hover efectul, este prea lent”: 260 → 100 ms; apoi, în aceeași zi, „faceți mai rapid
   să pornească”: 100 → 0 ms (pornește la primul cadru după ce mouse-ul intră pe link). Doar așteptarea de dinaintea pornirii; durata
   mișcării (600 ms) e neschimbată. */
const HOVER_INTENT = 0;
/* 2026-12-18, Vlad (desktop): „când trec cu mouse-ul repede prin 2 linkuri și mă opresc la al 3-lea, cele 2 din urmă nu trebuie să se deschidă;
   mai rapid să pornească efectul, iar când iau mouse-ul tot mai repede să se închidă”.
   1. La mouse, plecarea întoarce efectul PE LOC, din punctul în care e (înainte: mergea până la capăt și abia apoi se întorcea, deci linkurile
      peste care doar treceai se deschideau complet în urma ta). Curba de început e lentă, deci o trecere scurtă nu apucă să miște nimic vizibil.
      Atingerea scurtă pe ecran tactil își termină în continuare drumul (`finish`), altfel nu s-ar vedea deloc.
   2. Cronologia rulează mai repede: înainte ×RATE_IN (1050 → ~780 ms), înapoi ×RATE_OUT (1050 → ~660 ms). Curbele și decalajele sunt aceleași. */
const RATE_IN = 1.35;
const RATE_OUT = 1.6;

/* Curbă Bézier ca în CSS: x(u) se rezolvă prin înjumătățire, apoi y(u). */
const bezier = (x1: number, y1: number, x2: number, y2: number) => (x: number) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const at = (a: number, b: number, u: number) => 3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    if (at(x1, x2, mid) < x) lo = mid;
    else hi = mid;
  }
  return at(y1, y2, (lo + hi) / 2);
};
const IN_QUINT = bezier(0.64, 0, 0.78, 0);
const IN_OUT_QUINT = bezier(0.83, 0, 0.17, 1);
const OUT_QUINT = bezier(0.22, 1, 0.36, 1);

type Motion = {
  rel: HTMLElement;
  abs: HTMLElement;
  text: HTMLElement;
  exit: number;
  time: number;
  direction: 1 | -1 | 0;
  hover: boolean;
  focus: boolean;
  finish: boolean; // atingere scurtă: drumul înainte se termină, apoi se întoarce singur
  touchTimer: number;
  intentTimer: number;
};

const motions = new WeakMap<HTMLElement, Motion>();
const active = new Set<Motion>();
let raf = 0;
let lastFrame = 0;

function paint(m: Motion) {
  if (m.time <= 0) {
    // în repaus nu rămâne nimic scris pe elemente: decide CSS-ul
    m.rel.style.transform = '';
    m.abs.style.transform = '';
    m.text.style.transform = '';
    return;
  }
  const relK = IN_QUINT(m.time / DURATION);
  const squareK = IN_OUT_QUINT((m.time - SQUARE_DELAY) / DURATION);
  const textK = OUT_QUINT((m.time - TEXT_DELAY) / DURATION);
  m.rel.style.transform = `translateY(${m.exit * relK}%)`;
  m.abs.style.transform = `translateY(${160 * (1 - squareK)}%) scale(${0.2 + 0.8 * squareK})`;
  m.text.style.transform = `translateY(${160 * (1 - textK)}%)`;
}

function frame(now: number) {
  const dt = Math.min(now - lastFrame, 50); // un cadru pierdut nu sare peste efect
  lastFrame = now;
  for (const m of active) {
    m.time = Math.min(TOTAL, Math.max(0, m.time + m.direction * dt * (m.direction > 0 ? RATE_IN : RATE_OUT)));
    paint(m);
    const wanted = m.hover || m.focus;
    if (m.direction > 0 && m.time >= TOTAL) m.direction = wanted ? 0 : -1;
    else if (m.direction < 0 && m.time <= 0) { m.direction = 0; m.finish = false; }
    if (!m.direction) active.delete(m);
  }
  raf = active.size ? requestAnimationFrame(frame) : 0;
}

function update(m: Motion) {
  const wanted = m.hover || m.focus;
  if (wanted) {
    if (m.time >= TOTAL) return;
    m.direction = 1;
  } else {
    if (m.direction > 0 && m.finish) return; // atingere: termină întâi drumul înainte, apoi se întoarce singur (frame)
    if (m.time <= 0) return;
    m.direction = -1;
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    m.time = wanted ? TOTAL : 0;
    m.direction = 0;
    paint(m);
    active.delete(m);
    return;
  }
  active.add(m);
  if (!raf) {
    lastFrame = performance.now();
    raf = requestAnimationFrame(frame);
  }
}

function motionOf(act: HTMLElement): Motion | null {
  const known = motions.get(act);
  if (known) return known;
  const rel = act.querySelector<HTMLElement>('.nav-act-rel');
  const abs = act.querySelector<HTMLElement>('.nav-act-abs');
  const text = act.querySelector<HTMLElement>('.nav-act-abs-text');
  if (!rel || !abs || !text) return null;
  /* La dezvoltare, reîncărcarea la cald a modulului lăsa pe elemente animațiile versiunii vechi, care
     acopereau transformurile de aici: efectul nu se mai vedea până la un refresh complet. */
  if (import.meta.env.DEV) {
    for (const el of [rel, abs, text]) el.getAnimations().forEach((a) => a.cancel());
  }
  const motion: Motion = {
    rel,
    abs,
    text,
    // butonul RO e mai înalt decât textul: textul trebuie să urce mai mult ca să iasă din el
    exit: act.classList.contains('lang-toggle') ? -200 : -150,
    time: 0,
    direction: 0,
    hover: false,
    focus: false,
    finish: false,
    touchTimer: 0,
    intentTimer: 0,
  };
  motions.set(act, motion);
  return motion;
}

/* Gazda hoverului: la linkul cu meniu e tot blocul (link + meniu), ca efectul să rămână aprins
   cât timp mouse-ul e în meniu. */
function hostOf(node: EventTarget | null): HTMLElement | null {
  if (!(node instanceof Element)) return null;
  return node.closest<HTMLElement>('.nav-has-sub') ?? node.closest<HTMLElement>('.nav-act');
}

function actOf(host: HTMLElement): HTMLElement | null {
  return host.matches('.nav-act') ? host : host.querySelector<HTMLElement>(':scope > .nav-act');
}

export function useNavActionMotion(headerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const setHover = (host: HTMLElement, on: boolean) => {
      const act = actOf(host);
      const motion = act && motionOf(act);
      if (!motion || motion.hover === on) return;
      motion.hover = on;
      update(motion);
    };

    const onOver = (e: PointerEvent) => {
      const host = hostOf(e.target);
      if (!host || host === hostOf(e.relatedTarget)) return;
      if (e.pointerType === 'touch') return;
      const act = actOf(host);
      const motion = act && motionOf(act);
      if (!motion) return;
      window.clearTimeout(motion.intentTimer);
      motion.finish = false;
      // linkul deja aprins (efectul încă rulează) revine imediat; altfel așteptăm să vedem că mouse-ul rămâne
      if (motion.time > 0) setHover(host, true);
      else motion.intentTimer = window.setTimeout(() => setHover(host, true), HOVER_INTENT);
    };
    const onOut = (e: PointerEvent) => {
      const host = hostOf(e.target);
      if (!host || host === hostOf(e.relatedTarget)) return;
      if (e.pointerType === 'touch') return;
      const act = actOf(host);
      const motion = act && motionOf(act);
      if (motion) window.clearTimeout(motion.intentTimer); // a trecut doar prin el: nu pornește
      setHover(host, false);
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      const host = hostOf(e.target);
      const act = host && actOf(host);
      const motion = act && motionOf(act);
      if (!host || !motion) return;
      window.clearTimeout(motion.touchTimer);
      motion.touchTimer = window.setTimeout(() => setHover(host, true), TOUCH_DELAY);
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      const host = hostOf(e.target);
      const act = host && actOf(host);
      const motion = act && motionOf(act);
      if (!host || !motion) return;
      window.clearTimeout(motion.touchTimer);
      // apăsare scurtă: efectul pornește oricum și se termină singur
      motion.finish = true;
      setHover(host, true);
      setHover(host, false);
    };
    const onCancel = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      const host = hostOf(e.target);
      const act = host && actOf(host);
      const motion = act && motionOf(act);
      if (!host || !motion) return;
      window.clearTimeout(motion.touchTimer); // a fost scroll, nu apăsare
      setHover(host, false);
    };

    const onFocusIn = (e: FocusEvent) => {
      const act = e.target instanceof HTMLElement && e.target.matches('.nav-act:focus-visible') ? e.target : null;
      const motion = act && motionOf(act);
      if (!motion) return;
      motion.focus = true;
      update(motion);
    };
    const onFocusOut = (e: FocusEvent) => {
      const act = e.target instanceof HTMLElement && e.target.matches('.nav-act') ? e.target : null;
      const motion = act && motions.get(act);
      if (!motion || !motion.focus) return;
      motion.focus = false;
      update(motion);
    };

    header.addEventListener('pointerover', onOver);
    header.addEventListener('pointerout', onOut);
    header.addEventListener('pointerdown', onDown);
    header.addEventListener('pointerup', onUp);
    header.addEventListener('pointercancel', onCancel);
    header.addEventListener('focusin', onFocusIn);
    header.addEventListener('focusout', onFocusOut);
    return () => {
      header.removeEventListener('pointerover', onOver);
      header.removeEventListener('pointerout', onOut);
      header.removeEventListener('pointerdown', onDown);
      header.removeEventListener('pointerup', onUp);
      header.removeEventListener('pointercancel', onCancel);
      header.removeEventListener('focusin', onFocusIn);
      header.removeEventListener('focusout', onFocusOut);
    };
  }, [headerRef]);
}
