import { useEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import './HeroCursor.css';

/* Cursor-vizor peste sliderul de pe tot ecranul (2026-10-31, cerut de Vlad după
   productionportugal.com, apoi adaptat 10-31): o lupă mare în kaki-ul NOMA și,
   deasupra ei, „Vezi proiectul” cu literele de la „Înainte/După” de pe /servicii,
   care vine puțin în urma mouse-ului; literele intră alternativ de sus/jos.
   Peste săgeți lupa dispare și revine mânuța normală.
   Doar pe mouse real (hover:hover + pointer:fine); pe telefon nu se montează.
   rAF rulează doar cât eticheta încă ajunge din urmă cursorul, apoi se oprește. */
/* `only` (2026-12-18, clipurile de pe /renovare): cursorul apare DOAR peste elementele care se potrivesc cu acest selector din interiorul
   lui `targetRef`, nu peste tot containerul; restul paginii rămâne cu cursorul normal. `cursor: none` pe ele îl pune CSS-ul paginii. */
type Props = { targetRef: RefObject<HTMLElement | null>; label: string; only?: string };

export default function HeroCursor({ targetRef, label, only }: Props) {
  const [enabled, setEnabled] = useState(false);
  const cursorRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  // montat după hidratare: pe server și pe touch nu există
  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const root = targetRef.current;
    const cursor = cursorRef.current;
    const text = textRef.current;
    if (!enabled || !root || !cursor || !text) return;

    if (!only) root.classList.add('hc-active');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const p = { x: 0, y: 0, tx: 0, ty: 0, init: false };
    let raf = 0;
    let last = 0;

    const render = (time: number) => {
      raf = 0;
      const dt = last ? Math.min(time - last, 64) : 1000 / 60;
      last = time;
      const follow = reduce.matches ? 1 : 1 - Math.pow(0.9, dt / (1000 / 60));
      p.tx += (p.x - p.tx) * follow;
      p.ty += (p.y - p.ty) * follow;
      cursor.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%)`;
      text.style.transform = `translate3d(${p.tx - p.x}px, ${p.ty - p.y}px, 0)`;
      if (Math.abs(p.x - p.tx) + Math.abs(p.y - p.ty) > 0.05) raf = requestAnimationFrame(render);
      else last = 0;
    };

    const update = (target: EventTarget | null) => {
      const el = target instanceof Element ? target : null;
      const inside = !!el && root.contains(el) && root.style.visibility !== 'hidden';
      if (only) {
        const on = inside && !!el!.closest(only);
        cursor.classList.toggle('is-visible', on);
        text.classList.toggle('is-revealed', on);
        return;
      }
      const interactive = inside && !!el!.closest('button');
      cursor.classList.toggle('is-visible', inside);
      cursor.classList.toggle('is-interactive', interactive);
      text.classList.toggle('is-revealed', inside && !interactive);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      p.x = e.clientX;
      p.y = e.clientY;
      if (!p.init) { p.tx = p.x; p.ty = p.y; p.init = true; }
      update(e.target);
      if (!raf) raf = requestAnimationFrame(render);
    };
    // secțiunea care urcă peste slider la scroll: cursorul pleacă odată cu ea
    const onScroll = () => { if (p.init) update(document.elementFromPoint(p.x, p.y)); };
    const hide = () => { p.init = false; update(null); };
    const onVis = () => { if (document.hidden) hide(); };
    // după click se deschide un strat peste pagină (clipul mare): cursorul nu rămâne agățat deasupra lui
    const onClick = () => { if (only) window.setTimeout(onScroll, 60); };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('blur', hide);
    window.addEventListener('click', onClick);
    document.documentElement.addEventListener('pointerleave', hide);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove('hc-active');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('blur', hide);
      window.removeEventListener('click', onClick);
      document.documentElement.removeEventListener('pointerleave', hide);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [enabled, targetRef, only]);

  if (!enabled) return null;
  return createPortal(
    <div ref={cursorRef} className="hc" aria-hidden="true">
      <div className="hc-frame">
        {/* doar lupa (crucea și colțurile lor scoase, cerut 10-31), același desen ca lupa din galerii */}
        <svg className="hc-lupa" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeLinecap="round">
          <circle cx="14" cy="14" r="7" strokeWidth="2.3" />
          <path d="M19.4 19.4 L24.6 24.6" strokeWidth="2.6" />
          <path d="M14 11 V17 M11 14 H17" strokeWidth="2" />
        </svg>
      </div>
      <span ref={textRef} className="hc-text">
        {Array.from(label).map((ch, i) => (
          <span key={i} className="hc-char"><span>{ch}</span></span>
        ))}
      </span>
    </div>,
    document.body,
  );
}
