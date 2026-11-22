import { useEffect, useState, type RefObject } from 'react';

/* 2026-11-11, cerut: „nu mereu se deschid frumos” + „la scroll rapid trebuie să se facă repede și efectul”.
   Cauzele: (1) pozele erau `lazy` și nedecodate când pornea animația de 2 s, deci tăietura se deschidea peste un gol și poza apărea brusc;
   (2) efectul pornea abia când 20% din poză era în ecran și dura mereu 2 s, chiar dacă derulai repede.
   Acum: poza se aduce și se DECODEAZĂ din timp (când e la ~2 ecrane distanță), efectul pornește de abia ce vârful ei intră în ecran
   și doar după ce poza e gata (maxim 700 ms așteptare), iar la derulare rapidă (> 1,3 px/ms) folosește varianta scurtă `.is-fast`.
   Se reia la fiecare trecere, ca înainte (ieșită complet din ecran = resetat). */
let lastY = 0;
let lastT = 0;
let speed = 0; // px/ms, măsurat din scroll
if (typeof window !== 'undefined') {
  lastY = window.scrollY;
  lastT = performance.now();
  window.addEventListener(
    'scroll',
    () => {
      const now = performance.now();
      const dt = Math.max(1, now - lastT);
      speed = Math.abs(window.scrollY - lastY) / dt;
      lastY = window.scrollY;
      lastT = now;
    },
    { passive: true },
  );
}

export function useCardReveal(ref: RefObject<HTMLElement>) {
  const [state, setState] = useState({ on: false, fast: false });
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const img = box.querySelector('img');
    let decoded: Promise<unknown> | null = null;
    const warm = () => {
      if (!img || decoded) return;
      img.loading = 'eager';
      decoded = img.decode ? img.decode().catch(() => {}) : Promise.resolve();
    };
    let timer = 0;
    let gone = true; // true cât poza e în afara zonei de histerezis
    const near = new IntersectionObserver((e) => e[0].isIntersecting && warm(), { rootMargin: '200% 0px 200% 0px' });
    /* PORNIRE: cum îi intră vârful în ecran. RESETARE: separat, abia când iese COMPLET și cu o marjă mare (histerezis): înainte, o poză oprită
       chiar la muchia zonei de pornire comuta activ ↔ inactiv la fiecare pixel de scroll și apărea „licărirea” (reînchidere + redeschidere). */
    const enter = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        warm();
        gone = false;
        const fast = speed > 1.3;
        const go = () => { if (!gone) setState((s) => (s.on ? s : { on: true, fast })); };
        // cel mult 700 ms de așteptare pentru poză; apoi pornește oricum
        Promise.race([decoded ?? Promise.resolve(), new Promise((r) => (timer = window.setTimeout(r, 700)))]).then(go);
      },
      { rootMargin: '0px 0px -4% 0px', threshold: 0.04 },
    );
    const leave = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) return;
        gone = true;
        window.clearTimeout(timer);
        setState((s) => (s.on ? { on: false, fast: false } : s));
      },
      { rootMargin: '30% 0px 30% 0px', threshold: 0 },
    );
    near.observe(box);
    enter.observe(box);
    leave.observe(box);
    return () => {
      near.disconnect();
      enter.disconnect();
      leave.disconnect();
      window.clearTimeout(timer);
    };
  }, [ref]);
  return state;
}
