import { useEffect, useRef, type ReactNode } from 'react';

/* Secțiune care stă lipită pe loc cât urcă următoarea peste ea (2026-11-04). Doar `position: sticky`,
   fără mișcare scrisă pe derulare, deci fără tremur și cu tot conținutul în HTML. Dacă secțiunea e mai
   înaltă decât ecranul, se lipește abia când i-a ajuns marginea de jos în ecran, ca să se poată citi
   toată înainte să fie acoperită.

   `exit` (2026-11-05, cerut: „elementele să alunece în sus, să nu se oprească, și după să pornească următoarea secțiune”):
   piesele pornesc eșalonat, se accelerează lin, apoi urcă continuu odată cu derularea, și cât urcă secțiunea următoare peste
   ele. Înainte să urce ea e un spațiu de derulare (marginea ei de sus, --home-exit-run în Home.css). Merge și înapoi.
   Mutate cu proprietatea CSS `translate`, nu `transform`, ca să nu se bată cu aparițiile (framer-motion). Doar pe desktop. */
const RATE = 0.7; // cât urcă piesele față de derulare; secțiunea următoare urcă 1:1, deci le ajunge din urmă
const STAGGER = 0.12; // decalajul dintre piese, din `lead`
const EASE = 0.5; // pe ce distanță ajung la viteza finală, din `lead`
const TOUCH = '(hover: none), (max-width: 992px)'; // aceeași condiție ca în Home.css

export default function RiseLayer({ children, exit }: { children: ReactNode; exit?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    /* Pe telefon înălțimea ecranului se ia O DATĂ și se reia doar când se schimbă lățimea (rotire). Barele Safari care apar și dispar la
       derulare dau `resize` și altă înălțime; recalculat de fiecare dată, `top` se schimba cât secțiunea era lipită, deci secțiunea sărea
       (2026-12-07, Vlad: ultima secțiune de pe homepage „buguită”). Golul rămas sub ea când barele se strâng are culoarea ei (Home.css). */
    const touch = window.matchMedia(TOUCH).matches;
    let vh = document.documentElement.clientHeight;
    let vw = window.innerWidth;
    const fit = () => {
      const over = el.offsetHeight - vh;
      el.style.top = over > 0 ? `${-over}px` : '0px';
    };
    const onResize = () => {
      if (touch && window.innerWidth === vw) return;
      vw = window.innerWidth;
      vh = document.documentElement.clientHeight;
      fit();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener('resize', onResize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    const next = el?.nextElementSibling as HTMLElement | null;
    if (!el || !next || !exit) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    /* Pe telefon NU (Vlad, 2026-11-05: „vreau înapoi cum era, nu-mi plac efectele noi”): secțiunile urcă simplu, una peste alta. */
    if (window.matchMedia(TOUCH).matches) return;

    let run = 0; // spațiul de derulare de dinaintea secțiunii următoare (px)
    let fade = 0;
    let lead = 0; // distanța de referință pentru decalaj și accelerare (px)
    let pieces: HTMLElement[] = [];
    let raf = 0;
    let last = 0;

    const measure = () => {
      fade = parseFloat(getComputedStyle(next, '::before').height) || 0;
      run = (parseFloat(getComputedStyle(next).marginTop) || 0) - fade;
      lead = Math.max(run, window.innerHeight * 0.3);
      last = -1;
    };

    const apply = () => {
      raf = 0;
      const nextTop = next.getBoundingClientRect().top;
      if (nextTop <= 0 && last > 0) return; // acoperită complet: nimic de mișcat
      const stuckBottom = el.getBoundingClientRect().height + (parseFloat(el.style.top) || 0);
      const used = Math.max(stuckBottom + run + fade - nextTop, 0);
      if (used === last) return;
      if (!pieces.length || last <= 0) pieces = Array.from(el.querySelectorAll<HTMLElement>(exit));
      last = used;
      const e = lead * EASE;
      pieces.forEach((piece, i) => {
        const u = used - i * STAGGER * lead;
        const y = u <= 0 ? 0 : u < e ? (RATE * u * u) / (2 * e) : RATE * (u - e / 2);
        piece.style.translate = y > 0 ? `0 ${(-y).toFixed(2)}px` : '';
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(apply); };
    const onResize = () => { measure(); onScroll(); };

    measure();
    apply();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      pieces.forEach((p) => { p.style.translate = ''; });
    };
  }, [exit]);

  return <div className="home-rise-layer" ref={ref}>{children}</div>;
}
