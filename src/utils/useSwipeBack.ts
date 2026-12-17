import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

/* Glisare spre dreapta = înapoi, pe TOT site-ul, doar pe telefon.
   2026-12-17, Vlad: întâi pe pagina unui proiect („vreau să dau cu degetul din stânga spre dreapta și să mă ducă unde eram”), apoi
   „nu doar când dau din stânga ecranului, pur și simplu când avem mișcarea spre dreapta”, apoi „ar fi super să am mișcarea asta peste tot”.

   Ce face: o glisare clar orizontală spre dreapta, de oriunde de pe ecran, duce la pagina de dinainte (istoricul browserului, deci și
   poziția de derulare se reface ca la butonul „înapoi”). O pagină poate da propria întoarcere cu `setSwipeBackHandler` (pagina de proiect:
   pagina din care ai venit, cu proiectul readus în ecran). Pe prima pagină a vizitei nu există „înapoi” în site, deci nu se întâmplă nimic.

   Când NU se declanșează (fiecare a fost un caz real de pe NOMA):
   - mișcarea nu e clar orizontală: sub 70 px, mai puțin de 2× pe orizontală față de verticală, peste 0,7 s, sau mai multe degete;
   - e deschis un strat peste pagină (poză mărită, clip, meniu, fereastră): pagina e blocată la derulare (`overflow: hidden` pe html,
     hook-ul comun useScrollLock) sau meniul hamburger e deschis;
   - degetul a pornit pe ceva care are glisarea lui orizontală: sliderul din hero, o bandă care se derulează în lateral, un element cu
     `touch-action` fără `pan-x`, un câmp de formular, un clip, o hartă, sau orice marcat cu `data-no-swipe-back`.
   Gestul de margine al browserului (Safari) rămâne al lui: când îl ia el, pagina primește `touchcancel`. */

const PHONE = '(hover: none) and (pointer: coarse) and (max-width: 768px)';
const OWN_SWIPE = '#hps-container, [data-no-swipe-back], input, textarea, select, [contenteditable="true"], video, iframe, .pd-lightbox';

let custom: (() => void) | null = null;
/** Pagina curentă își dă propria întoarcere; `null` la demontare. */
export function setSwipeBackHandler(fn: (() => void) | null): void { custom = fn; }

function hasOwnHorizontalGesture(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target.closest(OWN_SWIPE)) return true;
  for (let el: Element | null = target; el && el !== document.documentElement; el = el.parentElement) {
    const cs = getComputedStyle(el);
    const ta = cs.touchAction;
    if (ta === 'none' || ta === 'pan-y' || ta === 'pinch-zoom') return true;
    if ((cs.overflowX === 'auto' || cs.overflowX === 'scroll') && el.scrollWidth > el.clientWidth + 4) return true;
  }
  return false;
}

function overlayOpen(): boolean {
  const html = document.documentElement;
  return html.style.overflow === 'hidden' || document.body.style.overflow === 'hidden' || !!document.querySelector('.noma-header.nav-open');
}

export function useSwipeBack(): void {
  const navigate = useNavigate();
  useEffect(() => {
    if (!window.matchMedia(PHONE).matches) return;
    let sx = 0, sy = 0, st = 0, armed = false;
    const start = (e: TouchEvent) => {
      armed = e.touches.length === 1 && !overlayOpen() && !hasOwnHorizontalGesture(e.target);
      if (!armed) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = performance.now();
    };
    const move = (e: TouchEvent) => { if (e.touches.length > 1) armed = false; };
    const end = (e: TouchEvent) => {
      if (!armed) return;
      armed = false;
      const t = e.changedTouches[0];
      const dx = t.clientX - sx, dy = Math.abs(t.clientY - sy);
      if (dx < 70 || dy * 2 > dx || performance.now() - st > 700 || overlayOpen()) return;
      if (custom) { custom(); return; }
      /* react-router ține în history.state.idx a câta pagină din site e aceasta; 0 = prima pagină a vizitei */
      if ((window.history.state?.idx ?? 0) > 0) navigate(-1);
    };
    const cancel = () => { armed = false; };
    document.addEventListener('touchstart', start, { passive: true });
    document.addEventListener('touchmove', move, { passive: true });
    document.addEventListener('touchend', end, { passive: true });
    document.addEventListener('touchcancel', cancel, { passive: true });
    return () => {
      document.removeEventListener('touchstart', start);
      document.removeEventListener('touchmove', move);
      document.removeEventListener('touchend', end);
      document.removeEventListener('touchcancel', cancel);
    };
  }, [navigate]);
}
