import { Fragment, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import './VideoCaptions.css';

/* Subtitrări „karaoke” pentru clipurile cu sunet din lightbox (2026-10-27):
   UN singur rând odată, iar cuvântul rostit chiar acum se aprinde (cerut de
   Vlad: „nu sec, nu 3 rânduri care acoperă clipul”).
   Datele: `<clip>.ro.json` = [{ s, e, w: [[start, end, "cuvânt"], ...] }],
   din transcrierea Whisper locală (~/tools/media: transcribe.py → cues_words.py),
   corectată de mână. Fișierul (3-6 KB) se cere abia când se montează lightbox-ul.
   Sincronizarea: rAF DOAR cât clipul rulează; starea se schimbă doar când se
   schimbă replica sau cuvântul (nu la fiecare cadru). Rețeta: skill-ul /clipuri. */
type Cue = { s: number; e: number; w: [number, number, string][] };

export default function VideoCaptions({ videoRef, src, className = '' }: { videoRef: RefObject<HTMLVideoElement>; src: string; className?: string }) {
  const [cues, setCues] = useState<Cue[]>([]);
  const [pos, setPos] = useState<{ cue: number; word: number }>({ cue: -1, word: -1 });
  const posRef = useRef(pos);

  useEffect(() => {
    let alive = true;
    fetch(src).then((r) => (r.ok ? r.json() : [])).then((d: Cue[]) => { if (alive) setCues(d); }).catch(() => {});
    return () => { alive = false; };
  }, [src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !cues.length) return;
    let raf = 0;
    const update = () => {
      const t = video.currentTime;
      const cue = cues.findIndex((c) => t >= c.s && t < c.e);
      let word = -1;
      if (cue >= 0) {
        const ws = cues[cue].w;
        for (let i = ws.length - 1; i >= 0; i--) if (t >= ws[i][0]) { word = i; break; }
      }
      if (cue !== posRef.current.cue || word !== posRef.current.word) {
        posRef.current = { cue, word };
        setPos(posRef.current);
      }
    };
    const loop = () => { update(); raf = requestAnimationFrame(loop); };
    const start = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); update(); };
    video.addEventListener('play', start);
    video.addEventListener('pause', stop);
    video.addEventListener('seeked', update);
    video.addEventListener('ended', stop);
    if (!video.paused) start(); else update();
    return () => {
      cancelAnimationFrame(raf);
      video.removeEventListener('play', start);
      video.removeEventListener('pause', stop);
      video.removeEventListener('seeked', update);
      video.removeEventListener('ended', stop);
    };
  }, [videoRef, cues]);

  const cue = pos.cue >= 0 ? cues[pos.cue] : null;
  return (
    <div className={`vcap ${className}`} aria-hidden="true">
      {cue && (
        <span className="vcap-line" key={pos.cue}>
          {cue.w.map(([, , text], i) => (
            <Fragment key={i}>
              {i > 0 && ' '}
              <span className={i === pos.word ? 'vcap-w is-now' : i < pos.word ? 'vcap-w is-past' : 'vcap-w'}>{text}</span>
            </Fragment>
          ))}
        </span>
      )}
    </div>
  );
}
