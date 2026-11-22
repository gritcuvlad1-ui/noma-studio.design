import { useEffect, useId, useRef, useState } from 'react';
import './FaqItem.css';

/* Întrebare frecventă ca acordeon (pagina /intrebari-frecvente), 2026-11-17, cerut: „se văd doar întrebările, apas și citesc
   răspunsul, în stilul NOMA, cu lumini LED și rămcuțe”. Fiecare card se deschide independent.
   Răspunsul rămâne MEREU în HTML (panoul se închide prin grid 0fr, nu display:none): îl citesc crawlerele și asistenții AI,
   iar schema FAQPage e generată din aceleași date. */
const FaqItem = ({ question, answer }: { question: string; answer: string }) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const btnId = `${uid}-q`;
  const panelId = `${uid}-a`;

  /* Lenis (desktop) își citește plafonul de scroll printr-un ResizeObserver cu debounce: un panou care își schimbă înălțimea
     printr-o TRANZIȚIE lasă plafonul vechi cât durează, iar pagina „se mișcă singură” la click. Fix ca pe Servicii: observ
     cardul și chem `lenis.resize()` la fiecare schimbare, fără un timer ghicit pe durata tranziției. */
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => { window.__lenis?.resize(); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={rootRef} className={`qa${open ? ' qa--open' : ''}`}>
      <h3 className="qa-question">
        <button type="button" id={btnId} className="qa-summary" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((o) => !o)}>
          <span className="qa-text">{question}</span>
          <span className="qa-icon" aria-hidden="true" />
        </button>
      </h3>
      <div className="qa-panel" id={panelId} role="region" aria-labelledby={btnId}>
        <div className="qa-panel-inner">
          <p className="qa-answer">{answer}</p>
        </div>
      </div>
    </div>
  );
};

export default FaqItem;
