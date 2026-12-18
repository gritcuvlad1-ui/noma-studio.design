import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useScrollLock } from '../utils/useScrollLock';
import { rich, capFirst } from '../utils/rich';
import { useLanguage } from '../i18n/LanguageContext';
import { IconClose } from './PremiumIcons';
import HeroCursor from './HeroCursor';
import './ConsultCase.css'; /* stilurile textului din carduri (titlu, alineate, puncte) */
import './RenovareClips.css';

/* Clipurile „Implementare by NOMA DESIGN” de pe /renovare (2026-11-17), portret 9:16, ~50 s, 720×1280, MP4 H.264 ~0,95 Mbps cu
   sunet (~6 MB fiecare; sursele de 4K NU sunt în proiect: ~/Desktop/renovare.MOV și ~/Desktop/NOMA/afterbefore/…, neatinse).
   Cardul: poster AVIF/WebP mereu pe loc; <video> montat la ≤ 300 px de ecran, rulează MUT când e ≥ 40% vizibil (ținut într-un ref și
   pornit și la montare, altfel rămâne oprit la derulare bruscă). Click: lightbox cu sunet și comenzile native. */
export const CLIPS = [
  /* ordinea = ordinea cardurilor pe pagină (2026-11-21), ca „01 / 03” din ecranul complet să se potrivească */
  /* 2026-11-21: al treilea clip (8 s, electrician la tavan + echipa pe șantier), din ~/Downloads/copy_B1D223D7-….MOV (1080×1920 HEVC, neatins); cardul „Echipă proprie” */
  { src: '/renovare/implementare-3.mp4', preview: '/renovare/implementare-3-preview-v2.mp4', previewTall: '/renovare/implementare-3-preview-tall-v3.mp4', poster: '/renovare/implementare-3-poster-v2' },
  /* 2026-11-21: al patrulea clip (16 s, planul tehnic verificat pe șantier, demolare, instalații), din ~/Downloads/copy_E8DED538-….MOV (1080×1920 HEVC, neatins); cardul „Control riguros” */
  { src: '/renovare/implementare-4.mp4', preview: '/renovare/implementare-4-preview-v2.mp4', previewTall: '/renovare/implementare-4-preview-tall-v3.mp4', poster: '/renovare/implementare-4-poster-v2' },
  /* 2026-11-21: al cincilea clip (20 s, bucătărie la comandă, pat tapițat cu ladă, montaj mobilier), din ~/Downloads/copy_0F4DD504-….MOV (1080×1920 HEVC, neatins); cardul „Mobilier complet” */
  { src: '/renovare/implementare-5.mp4', preview: '/renovare/implementare-5-preview-v2.mp4', previewTall: '/renovare/implementare-5-preview-tall-v3.mp4', poster: '/renovare/implementare-5-poster-v2' },
  /* `preview` = varianta mică, fără sunet, doar pentru cardul care rulează singur (2026-11-18: clipul întreg de 6 MB, 720×1280, decodat chiar
     la sosirea pe secțiune, dădea sacadări; măsurat în Chrome, DPR 2: 3–12 cadre pierdute cu el, 0 fără el). `preview` = 640×800 (4:5, ca
     rama de pe desktop), `previewTall` = 432×768 (9:16, telefon/tabletă), ambele primele 12 s, ~0,7–1 MB. Clipul întreg rămâne în lightbox.
     2026-11-20 („clipul s-a pixelat”): cadrul de pe desktop are 490×612 px CSS = 980×1225 px la DPR 2, iar preview-ul de 640×800 se întindea ~1,5×. Refăcute DIN
     ORIGINAL (~/Desktop/renovare.MOV, 2160×3840), primele 8 s, H.264 Main (decodare ieftină, ca la /work), crop 4:5 centrat: `-v2.mp4` = 960×1200 CRF 22 (~2,4 MB),
     `-tall-v2.mp4` = 720×1280 CRF 23 (~1,7 MB). Nume noi (v2) ca să nu rămână cache-ul vechi. Lectia navbarului: vezi heroTone.ts (drawImage pe video la fiecare cadru = lag). */
  /* 2026-12-09: previzualizările de TELEFON refăcute mai ușoare (`-tall-v3`, 0,9–1,2 MB în loc de 1,4–2,7 MB), din originale: 720×1280, 30 fps,
     H.264 Main, CRF 26 cu plafon 1000 kbps, preset veryslow. Motiv: pe rețea slabă clipul pornea după 4–6 s (măsurat cu `imagini/tools/clip-start.mjs`).
     Comparat cadru cu cadru lângă original. Originalul clipului 1 e acum în ~/Desktop/NOMA/afterbefore/copy_CDAAB702-….mov. Cele de desktop (`-v2`) neatinse. */
  { src: '/renovare/implementare-1.mp4', preview: '/renovare/implementare-1-preview-v2.mp4', previewTall: '/renovare/implementare-1-preview-tall-v3.mp4', poster: '/renovare/implementare-1-poster-v2' },
  /* 2026-11-20: al doilea clip (22 s, mobilierul gata), din ~/Downloads/copy_EF90E4A9-….mov (1080×1920 HEVC, neatins). Stă în cardul „Echipă proprie…”
     (ConsultCase.tsx), nu aici. Lightbox: 720×1280 cu sunet, ~1,2 Mbps (3,3 MB); preview-urile cu tools/encode-clip.sh din skill-ul /imagini. */
  { src: '/renovare/implementare-2.mp4', preview: '/renovare/implementare-2-preview-v2.mp4', previewTall: '/renovare/implementare-2-preview-tall-v3.mp4', poster: '/renovare/implementare-2-poster-v2' },
];

/* clipurile montate pe pagină: rulează doar cel cu cea mai mare parte vizibilă (vezi `sync` în ClipCard) */
const players = new Set<{ ratio: { current: number }; sync: () => void }>();
const pickLeader = () => {
  let best: { current: number } | null = null;
  players.forEach((p) => { if (p.ratio.current > 0 && (!best || p.ratio.current > best.current)) best = p.ratio; });
  return best;
};

/* 2026-12-09 („pe telefon primul clip pornește peste câteva secunde, iar cele de mai jos pornesc uneori greu”). Măsurat pe motorul Safari cu
   profil de iPhone și rețea limitată (`imagini/tools/clip-start.mjs`): la intrarea pe pagină se montau DOUĂ clipuri deodată și își împărțeau
   rețeaua (în primele 9 s: 1,1 MB din fiecare). Pe ecrane tactile clipurile se montează acum PE RÂND, cel mai apropiat de ecran primul;
   următorul primește rândul când cel dinainte poate rula (sau după 4 s), iar cât timp clipul din ecran încă se încarcă nu începe niciun altul
   (`hold`). Clipul la care omul a ajuns deja nu stă la rând. Pe calculator nu se schimbă nimic.
   Încercate și SCOASE în aceeași zi: (a) clipul adus întreg cu fetch și redat din memorie (blob): pe 3 Mbps suma așteptărilor a rămas aceeași,
   pe 8 Mbps a ieșit mai rău (1,1–1,4 s la fiecare clip); (b) rând doar pe pornirea-scurtă, nu pe montare: descărcarea începe la montare, deci
   nu schimba nimic. Ce rămâne după rând e greutatea fișierelor (vezi `clipuri-fluide.md`). */
type Turn = { el: Element; start: () => void; done?: () => void };
const turns: Turn[] = [];
let current: Turn | null = null;
let hold = 0;
const pumpTurns = () => {
  if (current || hold > 0 || !turns.length) return;
  const mid = window.innerHeight / 2;
  const dist = (el: Element) => { const r = el.getBoundingClientRect(); return Math.abs((r.top + r.bottom) / 2 - mid); };
  turns.sort((a, b) => dist(a.el) - dist(b.el));
  const job = turns.shift()!;
  current = job;
  /* plasă: clip care nu ajunge să poată rula (Low Power Mode, rețea căzută) nu ține rândul mai mult de 4 s */
  const t = window.setTimeout(() => job.done?.(), 4000);
  job.done = () => { window.clearTimeout(t); if (current === job) { current = null; pumpTurns(); } };
  job.start();
};

export const ClipCard = ({ index, onOpen }: { index: number; onOpen: (i: number) => void }) => {
  const { t } = useLanguage();
  const clip = CLIPS[index];
  const frameRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const visible = useRef(false);
  /* 2026-11-20, cerut: FĂRĂ efect de intrare pe clip, iar derularea ca pe /work (productionportugal.com): clipul se MONTEAZĂ la ≤ 900 px de ecran,
     la `loadeddata` rămâne oprit pe primul cadru (decodorul e deja pornit), pornește când intră în ecran (marjă 100 px, ca la ei) și se DESCARCĂ
     (src scos, buffer eliberat) când se îndepărtează > 2200 px. */
  const [near, setNear] = useState(false);
  const [wide, setWide] = useState(false);
  /* `touch`: null până se află; pe tactil clipul se montează doar când îi vine rândul (`turn`) */
  const [touch, setTouch] = useState<boolean | null>(null);
  const [turn, setTurn] = useState(false);
  const turnJob = useRef<Turn | null>(null);
  useEffect(() => { setWide(window.matchMedia('(min-width: 1025px)').matches); setTouch(window.matchMedia('(hover: none)').matches); }, []);
  const [playing, setPlaying] = useState(false);

  /* 2026-11-20: UN singur clip rulează odată (cel mai vizibil). Cu două clipuri pe pagină, cât timp amândouă erau aproape de ecran, două
     decodoare video rulau simultan: 23–28 de cadre de 34 ms la derulare în Chrome real (DPR 2), 0 cu oricare dintre ele oprit. */
  const ratio = useRef(0);
  /* cât clipul din ecran se încarcă, montarea celorlalte stă pe loc */
  const holding = useRef(false);
  const release = useCallback(() => { if (holding.current) { holding.current = false; hold = Math.max(0, hold - 1); pumpTurns(); } }, []);
  useEffect(() => release, [release]);
  const sync = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (visible.current && pickLeader() === ratio) {
      if (v.readyState < 3 && !holding.current) { holding.current = true; hold += 1; }
      const p = v.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } else {
      v.pause();
      release();
    }
  }, [release]);

  /* rândul la montare (doar tactil) */
  useEffect(() => {
    const el = frameRef.current;
    if (!touch || !near || !el) return;
    /* deja în ecran: se montează pe loc și ține rândul celorlalte până pornește */
    if (visible.current) {
      if (!holding.current) { holding.current = true; hold += 1; }
      setTurn(true);
      return () => { release(); setTurn(false); };
    }
    const job: Turn = { el, start: () => setTurn(true) };
    turnJob.current = job;
    turns.push(job);
    pumpTurns();
    return () => {
      const i = turns.indexOf(job);
      if (i >= 0) turns.splice(i, 1);
      job.done?.();
      turnJob.current = null;
      setTurn(false);
    };
  }, [touch, near, release]);
  /* omul a ajuns la clip înainte să-i vină rândul: nu mai așteaptă */
  const jumpQueue = useCallback(() => {
    const job = turnJob.current;
    if (!job) return;
    const i = turns.indexOf(job);
    if (i >= 0) { turns.splice(i, 1); if (!holding.current) { holding.current = true; hold += 1; } setTurn(true); }
  }, []);
  const mounted = near && (touch === false || (touch === true && turn));

  useEffect(() => {
    const el = frameRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const entry = { ratio, sync };
    players.add(entry);
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting;
        ratio.current = e.isIntersecting ? e.intersectionRatio || 0.001 : 0;
        if (e.isIntersecting) jumpQueue();
        players.forEach((p) => p.sync());
      },
      { rootMargin: '100px 0px', threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] },
    );
    io.observe(el);
    return () => { io.disconnect(); players.delete(entry); };
  }, [sync, jumpQueue]);

  /* 2026-11-20 („pe telefon clipul așteaptă ~2 s să pornească”): Safari pe iPhone ignoră `preload="auto"` și începe descărcarea abia la
     play(). Trucul de la /work: cum se montează (≤ 900 px de ecran), îl pornim o clipă și îl oprim imediat, ca transferul și decodorul să fie
     gata când ajunge în ecran. Dacă între timp a devenit clipul vizibil, rămâne pornit. */
  useEffect(() => {
    if (!mounted) return;
    /* doar pe ecrane tactile (iPhone): pe desktop Chrome respectă `preload` și pornirea de decodor în plus costa 1–2 cadre pierdute la fiecare clip montat în timpul derulării (5 clipuri: 7–10 cadre pe trecere, 0 fără clipuri) */
    if (!window.matchMedia('(hover: none)').matches) return;
    const v = videoRef.current;
    if (!v) return;
    /* 2026-12-09: clipul montat când cadrul e DEJA în ecran nu primea niciun play() (pornirea-scurtă îl sărea, iar pe iPhone `loadeddata` nu
       vine fără play), deci aștepta următoarea derulare. Acum pornește direct. */
    if (visible.current) { sync(); return; }
    const p = v.play();
    if (p && typeof p.then === 'function') {
      p.then(() => { if (!(visible.current && pickLeader() === ratio)) v.pause(); }).catch(() => {});
    }
  }, [mounted, sync]);

  useEffect(() => {
    const el = frameRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setNear(true); return; }
    const mount = new IntersectionObserver(([e]) => { if (e.isIntersecting) setNear(true); }, { rootMargin: '900px 0px' });
    const keep = new IntersectionObserver(([e]) => { if (!e.isIntersecting) { setNear(false); setPlaying(false); } }, { rootMargin: '2200px 0px' });
    mount.observe(el);
    keep.observe(el);
    return () => { mount.disconnect(); keep.disconnect(); };
  }, []);

  return (
    <div className="rv-clip">
      <button
        ref={frameRef}
        type="button"
        className="rv-clip-frame"
        aria-label={t.renovare.clipLabel.replace('{n}', String(index + 1))}
        onClick={() => onOpen(index)}
      >
        <picture>
          <source type="image/avif" srcSet={`${clip.poster}.avif`} />
          <img className="rv-clip-poster" src={`${clip.poster}.webp`} width={1080} height={1920} alt="" loading="lazy" decoding="async" />
        </picture>
        {mounted && (
          <video
            ref={videoRef}
            className={`rv-clip-video${playing ? ' is-playing' : ''}`}
            src={wide ? clip.preview : clip.previewTall}
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
            tabIndex={-1}
            onLoadedData={sync}
            onCanPlay={() => turnJob.current?.done?.()}
            onPlaying={() => { setPlaying(true); release(); turnJob.current?.done?.(); }}
            onError={() => { release(); turnJob.current?.done?.(); }}
          />
        )}
      </button>
    </div>
  );
};

/* Lightbox-ul clipului (2026-11-21, cerut: „pe tot ecranul, buton înapoi jos în stânga, premium, inspirat din /work” = productionportugal.com):
   ecran plin; clipul vertical ocupă toată înălțimea (pe telefon acoperă tot ecranul), iar în spate posterul lui mărit și estompat (imagine
   STATICĂ, nu video: un blur pe video s-ar recalcula la fiecare cadru). Jos o bară discretă ca la /work: linie de progres de 1 px, „← Înapoi”
   în colțul stânga-jos, „01 / 02” cu săgeți la mijloc, iconița de difuzor (mute) în dreapta; texte mici, majuscule distanțate, fără rame.
   Click pe clip = pauză / pornire. Taste: Esc închide, ← → schimbă clipul, M sunetul, spațiu pauza. Telefon: tragi stânga/dreapta. */
const LB_TEXT: Record<string, { close: string; mute: string; unmute: string; paused: string; prev: string; next: string }> = {
  ro: { close: 'Închide clipul', mute: 'Oprește sunetul', unmute: 'Pornește sunetul', paused: 'Pauză', prev: 'Clipul anterior', next: 'Clipul următor' },
  ru: { close: 'Закрыть видео', mute: 'Выключить звук', unmute: 'Включить звук', paused: 'Пауза', prev: 'Предыдущее видео', next: 'Следующее видео' },
  en: { close: 'Close video', mute: 'Mute', unmute: 'Unmute', paused: 'Paused', prev: 'Previous video', next: 'Next video' },
};

export const ClipLightbox = ({ index, onClose, onStep }: { index: number; onClose: () => void; onStep: (d: number) => void }) => {
  const { t, language } = useLanguage();
  const L = LB_TEXT[language] ?? LB_TEXT.ro;
  useScrollLock(true);
  const touch0 = useRef({ x: 0, y: 0 });
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [closing, setClosing] = useState(false);
  const clip = CLIPS[index];

  const close = useCallback(() => {
    setClosing(true);
    window.setTimeout(onClose, 320);
  }, [onClose]);
  const toggleSound = useCallback(() => {
    const v = videoRef.current;
    if (v) v.muted = !v.muted;
  }, []);
  const togglePause = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play()?.catch(() => {});
    else v.pause();
  }, []);

  useEffect(() => { setProgress(0); setPaused(false); }, [index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') onStep(1);
      else if (e.key === 'ArrowLeft') onStep(-1);
      else if (e.key === 'm' || e.key === 'M') toggleSound();
      else if (e.key === ' ') { e.preventDefault(); togglePause(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close, onStep, toggleSound, togglePause]);

  /* 2026-12-16 (Vlad: „de ce cântă clipurile chiar dacă nu sunt pe site?”): cu fereastra clipului deschisă, la schimbarea filei sau a aplicației
     clipul mergea mai departe cu sunet, iar la sfârșit trecea singur la următorul, la nesfârșit. Acum se oprește când pagina nu mai e în față
     și pornește la loc la întoarcere, doar dacă noi l-am oprit (nu și dacă omul îl pusese pe pauză). */
  useEffect(() => {
    let byUs = false;
    const onVis = () => {
      const v = videoRef.current;
      if (!v) return;
      if (document.hidden) {
        if (!v.paused) { v.pause(); byUs = true; }
      } else if (byUs) {
        byUs = false;
        v.play()?.catch(() => {});
      }
    };
    const onHide = () => { const v = videoRef.current; if (v && !v.paused) { v.pause(); byUs = true; } };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pagehide', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pagehide', onHide);
    };
  }, []);

  const two = (n: number) => String(n).padStart(2, '0');

  return createPortal(
    <div
      className={`rv-lightbox${closing ? ' is-closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={t.renovare.clipAlt.replace('{n}', String(index + 1))}
      onTouchStart={(e) => { touch0.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - touch0.current.x;
        const dy = e.changedTouches[0].clientY - touch0.current.y;
        if (dy > 90 && dy > Math.abs(dx) * 1.5) close();
        else if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) && CLIPS.length > 1) onStep(dx < 0 ? 1 : -1);
      }}
    >
      <div className="rv-lb-ambient" aria-hidden="true" style={{ backgroundImage: `url(${clip.poster}.webp)` }} />
      <video
        key={index}
        ref={videoRef}
        className="rv-lightbox-video"
        src={clip.src}
        poster={`${clip.poster}.webp`}
        autoPlay
        playsInline
        controlsList="nodownload"
        onClick={togglePause}
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        onTimeUpdate={(e) => { const v = e.currentTarget; if (v.duration) setProgress(v.currentTime / v.duration); }}
        onEnded={() => { if (CLIPS.length > 1) onStep(1); }}
      />
      {/* 2026-12-15, cerut de Mihaela: „la videouri să punem și semnul cruciuliță să putem închide, în colț dreapta sus; ieri nu găseam cum să
          închid video”. Din 2026-12-16 e singurul buton de închidere („Înapoi” din stânga-jos a fost scos). */}
      <button type="button" className="rv-lb-close" aria-label={L.close} onClick={close}>
        <IconClose size={20} strokeWidth={1.5} />
      </button>
      {paused && <span className="rv-lb-paused" aria-hidden="true">{L.paused}</span>}
      <div className="rv-lb-bar">
        <div className="rv-lb-progress" aria-hidden="true"><span style={{ transform: `scaleX(${progress})` }} /></div>
        <div className="rv-lb-row">
          {/* 2026-12-16, cerut de Vlad: „← Înapoi” scos; clipul se închide din cruciulița din dreapta-sus. Celula goală ține numărătoarea pe centru. */}
          <span aria-hidden="true" />
          {CLIPS.length > 1 && (
            <div className="rv-lb-count">
              <button type="button" className="rv-lb-text" aria-label={L.prev} onClick={() => onStep(-1)}>‹</button>
              <span>{two(index + 1)} / {two(CLIPS.length)}</span>
              <button type="button" className="rv-lb-text" aria-label={L.next} onClick={() => onStep(1)}>›</button>
            </div>
          )}
          <button type="button" className="rv-lb-text rv-lb-sound" aria-label={muted ? L.unmute : L.mute} aria-pressed={muted} onClick={toggleSound}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" />
              {muted ? <path d="M16 9.5l5 5M21 9.5l-5 5" /> : <path d="M15.5 9a4 4 0 0 1 0 6M18.2 6.4a8 8 0 0 1 0 11.2" />}
            </svg>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};


/* Titlul pe 2 rânduri fixe, rândul de sus mai lung (metoda /curs): ruptura la spațiul care dă rânduri cât mai egale, cu primul ≥ al doilea */
const CONJ = /^(și|и|and)$/i;
const SMALL = /^(și|și,|de|la|al|a|în|cu|pe|и|в|на|с|and|of|for|the|a|to)$/i;
const splitTitle = (title: string): [string, string] => {
  const words = title.split(' ');
  /* întâi înaintea ultimului „și” (ca „Control riguros al calității / și conformității”), dacă rândul de sus nu iese vizibil mai scurt */
  for (let i = words.length - 1; i > 0; i--) {
    if (CONJ.test(words[i])) {
      const a = words.slice(0, i).join(' ');
      const b = words.slice(i).join(' ');
      if (a.length >= b.length - 3) return [a, b];
      break;
    }
  }
  let best: [string, string] = [title, ''];
  let diff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ');
    const b = words.slice(i).join(' ');
    if (SMALL.test(words[i - 1])) continue; /* niciun rând nu se termină cu „și”, „de”, „la”… */
    if (a.length >= b.length && a.length - b.length < diff) { diff = a.length - b.length; best = [a, b]; }
  }
  return best;
};

/* Ce clip stă în ce card (indexul din CLIPS); cardurile fără clip au deocamdată un loc rezervat (2026-11-21: „facem cardurile pentru fiecare clip,
   ulterior adăugăm clipurile”). Clipul 1 (șantier, livrări) = Achiziții; clipul 2 (mobilier gata, vesela în sertare) = Pregătire „la cheie”. */
const CLIP_FOR_CARD: Record<number, number> = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4 }; /* ordinea din CLIPS = ordinea cardurilor: Echipă, Control riguros, Mobilier, Achiziții, Pregătire „la cheie” (toate 5 au clip, 2026-11-21) */
const SOON: Record<string, string> = { ro: 'Clip în curând', ru: 'Видео скоро', en: 'Video coming soon' };

const RenovareClips = () => {
  const { t, language } = useLanguage();
  const blocks = t.renovare.service.blocks;
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + CLIPS.length) % CLIPS.length)), []);

  const cardsRef = useRef<HTMLDivElement>(null);

  /* 2026-12-18, Vlad: „clipurile mai înalte puțin, poate și un picuț mai late, deoarece aș vrea ca textul să aibă un efect de parallax fin
     și elegant”. Clipul e mai înalt decât textul de lângă el, iar textul alunecă lin în golul rămas cât rândul traversează ecranul: pornește
     puțin mai jos și ajunge puțin mai sus. Amplitudinea = jumătate din diferența de înălțime, cel mult 28 px, deci textul nu iese niciodată
     din dreptul clipului. Aceeași netezire ca pe /despre (0.12 pe cadru). Doar cu mouse, pe două coloane; pe telefon nu se mișcă nimic. */
  useEffect(() => {
    const el = cardsRef.current;
    if (!el) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1025px) and (prefers-reduced-motion: no-preference)').matches) return;
    const rows = Array.from(el.querySelectorAll<HTMLElement>('.rv-clips-row'));
    const copies = rows.map((r) => r.querySelector<HTMLElement>('.rv-clip-copy'));
    const medias = rows.map((r) => r.querySelector<HTMLElement>('.rv-clips-grid'));
    const cur = rows.map(() => 0.5);
    let amp = rows.map(() => 0);
    let raf = 0;
    const measure = () => {
      amp = rows.map((_, i) => {
        const c = copies[i], m = medias[i];
        return c && m ? Math.min(28, Math.max(0, (m.offsetHeight - c.offsetHeight) / 2)) : 0;
      });
    };
    const goal = (r: DOMRect, vh: number) => Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
    const tick = () => {
      const vh = window.innerHeight;
      let moving = false;
      rows.forEach((row, i) => {
        const c = copies[i];
        if (!c) return;
        const target = goal(row.getBoundingClientRect(), vh);
        const next = cur[i] + (target - cur[i]) * 0.12;
        if (Math.abs(target - next) > 0.0005) moving = true;
        cur[i] = next;
        c.style.transform = `translate3d(0, ${((0.5 - next) * 2 * amp[i]).toFixed(2)}px, 0)`;
      });
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const onResize = () => { measure(); kick(); };
    measure();
    rows.forEach((row, i) => { cur[i] = goal(row.getBoundingClientRect(), window.innerHeight); });
    kick();
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(onResize); /* fonturile și posterele pot schimba înălțimile după montare */
    rows.forEach((r) => ro.observe(r));
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', onResize);
      copies.forEach((c) => { if (c) c.style.transform = ''; });
    };
  }, [language]);

  return (
    <section className="renovare-section rv-clips" aria-label={t.renovare.clipsTitle}>
      <div className="container">
        {/* 2026-11-19, cerut: introducerea e informație generală despre NOMA, deci stă deasupra, în afara cardurilor */}
        <p className="consult-case-text rv-intro">{rich(t.renovare.intro)}</p>
        {/* 2026-11-21, cerut: toate etapele ca CARDURI, în ordinea textului lui Vlad (Echipă → Control → Mobilier → Achiziții → Pregătire), fiecare cu
            locul lui de clip, în oglindă (text stânga / clip dreapta, apoi invers); distanță mică între carduri (vor fi mai multe) */}
        {/* 2026-12-18, Vlad: pe clipuri, în loc de mânuță, lupa cu etichetă din prima secțiune a homepage-ului */}
        <HeroCursor targetRef={cardsRef} label={t.renovare.viewClip} only=".rv-clip-frame:not(.rv-clip-frame--soon)" />
        <div className="rv-cards" ref={cardsRef}>
          {blocks.map((b, i) => {
            const [l1, l2] = splitTitle(b.title);
            const clipIndex = CLIP_FOR_CARD[i];
            return (
              <article key={b.title} className={`rv-clips-row rv-clips-row--clip${i % 2 ? ' rv-clips-row--mirror' : ''}`}>
                <div className="rv-clip-copy">
                  <h2 className={`consult-case-title rv-clip-title${l1.length > 30 ? ' rv-clip-title--long' : ''}`} aria-label={b.title}>
                    <span className="consult-case-title-line">{l1}</span> {l2}
                  </h2>
                  <p className="consult-case-text rv-lead">{rich(b.lead)}</p>
                  {/* fiecare punct = o linie scurtă (în locul celor 3 puncte), eticheta evidențiată, apoi textul */}
                  <ul className="consult-case-list rv-points">
                    {b.items.map((it) => (
                      <li key={it.label}>
                        <span className="rv-point-label">{it.label}</span>
                        <span className="rv-point-text">{capFirst(it.text)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rv-clips-grid">
                  {clipIndex !== undefined ? (
                    <ClipCard index={clipIndex} onOpen={setOpen} />
                  ) : (
                    <div className="rv-clip">
                      <div className="rv-clip-frame rv-clip-frame--soon"><span>{SOON[language] ?? SOON.ro}</span></div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        <p className="consult-case-text rv-outro">{rich(t.renovare.service.outro)}</p>
      </div>
      {open !== null && <ClipLightbox index={open} onClose={close} onStep={step} />}
    </section>
  );
};

export default RenovareClips;
