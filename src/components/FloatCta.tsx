import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage, withLang } from '../i18n/LanguageContext';
import './FloatCta.css';

/* 2026-11-04, cerut de Vlad: pe tot site-ul un buton mereu prezent „Vezi prețurile și
   serviciile”, ca „Rezervă-ți locul” de pe /curs (pastilă jos, centrat), care duce la
   /servicii. Design după butonul de pe navarro.ro, centrat cu norișorul de cookie-uri. */
const IDLE_MS = 3000;

const FloatCta = () => {
  const { t, language } = useLanguage();
  /* 2026-11-04, cerut: după ~3 secunde fără derulare butonul
     coboară în afara ecranului; la prima derulare revine (mouse-ul singur nu-l readuce). Cât stă mouse-ul pe el nu se ascunde. */
  const [away, setAway] = useState(false);
  const overRef = useRef(false);

  useEffect(() => {
    let timer = 0;
    const arm = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (!overRef.current) setAway(true);
      }, IDLE_MS);
    };
    const wake = () => {
      setAway(false);
      arm();
    };
    /* 2026-11-04, cerut: revine DOAR la derulare, nu la simpla mișcare a mouse-ului. `wheel` prinde
       rotița și când pagina e deja la capăt (nu mai emite `scroll`); tastele de derulare dau `scroll`. */
    const events = ['scroll', 'wheel'] as const;
    events.forEach(e => window.addEventListener(e, wake, { passive: true }));
    arm();
    return () => {
      window.clearTimeout(timer);
      events.forEach(e => window.removeEventListener(e, wake));
    };
  }, []);

  return (
    <div
      className={`site-float-cta-wrap${away ? ' is-away' : ''}`}
      onMouseEnter={() => { overRef.current = true; }}
      onMouseLeave={() => { overRef.current = false; }}
    >
      <Link to={withLang('/servicii', language)} className="site-float-cta" tabIndex={away ? -1 : undefined}>
        <span className="site-float-cta-label">{t.home.floatingCta}</span>
        <span className="site-float-cta-icon" aria-hidden="true">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
      </Link>
    </div>
  );
};

export default FloatCta;
