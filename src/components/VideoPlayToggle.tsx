import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';
import './VideoPlayToggle.css';

/* Controalele clipurilor din lightbox, ca pe YouTube (2026-10-28, cerut de Vlad:
   „de ce nu pot pune pauză”, „±10 secunde cu săgețile, pe telefon dublu/triplu
   tap”). Clipurile n-au `controls` nativ (bară de derulare proprie, stil NOMA).
   - Telefon (touch): o atingere = pauză/pornire (după 280 ms, ca să nu se
     confunde cu atingerea dublă); dublă atingere pe jumătatea dreaptă = +10 s,
     pe stânga = −10 s; fiecare atingere în plus pe aceeași parte, cât semnul
     „10 s” e încă pe ecran, mai adaugă 10 s (triplă = 20 s).
   - Calculator: click = pauză/pornire imediat; ← / → = −/+10 s; Spațiu sau K =
     pauză/pornire.
   Cât e pe pauză, în centru stă un buton rotund cu triunghi (aceleași culori și
   sticlă ca butonul „X” de închidere). Stratul stă SUB bara de derulare și sub
   subtitrare (pointer-events:none), deci derularea merge ca înainte. Starea vine
   din evenimentele clipului (play/pause), nu dintr-o variabilă proprie: rămâne
   corectă și când autoplay-ul e blocat (iOS, economisire de baterie). */
const STEP = 10;
const DOUBLE_TAP_MS = 280;
const SEEK_CHAIN_MS = 750;

export default function VideoPlayToggle({ videoRef }: { videoRef: RefObject<HTMLVideoElement> }) {
  const [paused, setPaused] = useState(false);
  const [seek, setSeek] = useState<{ side: 'left' | 'right'; total: number; id: number } | null>(null);
  const tapRef = useRef<{ t: number; side: 'left' | 'right' } | null>(null);
  const chainRef = useRef<{ side: 'left' | 'right'; total: number; until: number } | null>(null);
  const singleTimer = useRef<number>(0);
  const hideTimer = useRef<number>(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const sync = () => setPaused(video.paused);
    sync();
    video.addEventListener('play', sync);
    video.addEventListener('playing', sync);
    video.addEventListener('pause', sync);
    return () => {
      video.removeEventListener('play', sync);
      video.removeEventListener('playing', sync);
      video.removeEventListener('pause', sync);
    };
  }, [videoRef]);

  const toggle = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }, [videoRef]);

  const jump = useCallback((side: 'left' | 'right') => {
    const video = videoRef.current;
    if (!video) return;
    const now = performance.now();
    const chain = chainRef.current && chainRef.current.side === side && now < chainRef.current.until ? chainRef.current : null;
    const total = (chain?.total ?? 0) + STEP;
    chainRef.current = { side, total, until: now + SEEK_CHAIN_MS };
    const d = Number.isFinite(video.duration) ? video.duration : Infinity;
    video.currentTime = Math.max(0, Math.min(d - 0.1, video.currentTime + (side === 'right' ? STEP : -STEP)));
    setSeek({ side, total, id: now });
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setSeek(null), SEEK_CHAIN_MS);
  }, [videoRef]);

  /* tastatura: lightbox-ul există în DOM doar cât e deschis, deci ascultăm pe window */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (e.key === ' ' && el?.classList?.contains('vtoggle')) return; // butonul focalizat se activează singur (click cu detail 0)
      if (e.key === 'ArrowRight') { e.preventDefault(); jump('right'); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); jump('left'); }
      else if (e.key === ' ' || e.key === 'k' || e.key === 'K') { e.preventDefault(); toggle(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [jump, toggle]);

  useEffect(() => () => { window.clearTimeout(singleTimer.current); window.clearTimeout(hideTimer.current); }, []);

  const onPointerUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse') { toggle(); return; }
    const r = e.currentTarget.getBoundingClientRect();
    const side: 'left' | 'right' = e.clientX - r.left < r.width / 2 ? 'left' : 'right';
    const now = performance.now();
    const chain = chainRef.current;
    if (chain && chain.side === side && now < chain.until) { jump(side); return; } // a 3-a, a 4-a atingere
    const last = tapRef.current;
    if (last && last.side === side && now - last.t < DOUBLE_TAP_MS) {
      window.clearTimeout(singleTimer.current);
      tapRef.current = null;
      jump(side);
      return;
    }
    tapRef.current = { t: now, side };
    window.clearTimeout(singleTimer.current);
    singleTimer.current = window.setTimeout(() => { tapRef.current = null; toggle(); }, DOUBLE_TAP_MS);
  };

  return (
    <>
      <button
        type="button"
        className={`vtoggle${paused ? ' is-paused' : ''}`}
        onPointerUp={onPointerUp}
        onClick={(e) => { if (e.detail === 0) toggle(); /* Enter / Spațiu pe buton focalizat */ }}
        aria-label={paused ? 'Pornește clipul' : 'Pune clipul pe pauză'}
      >
        <span className="vtoggle-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="24" height="24">
            {/* triunghi simetric (sus/jos față de y=12), colțuri rotunjite din `stroke`;
                centrul lui de GREUTATE ((8.5+8.5+19)/3 = 12) stă în centrul viewBox-ului, deci
                pare centrat în cerc fără nicio margine în plus (centrarea cutiei l-ar
                împinge vizual spre stânga) */}
            <path d="M8.5 6.5 19 12 8.5 17.5Z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          </svg>
        </span>
      </button>
      {seek && (
        <div key={seek.id} className={`vseek vseek--${seek.side}`} aria-live="polite">
          <span className="vseek-pill">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" className="vseek-arrows">
              <path d="M5 6.5l6 5.5-6 5.5M12 6.5l6 5.5-6 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>{seek.total} s</span>
          </span>
        </div>
      )}
    </>
  );
}
