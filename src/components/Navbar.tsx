import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage, withLang } from '../i18n/LanguageContext';
import type { Language } from '../i18n/types';
import { Magnetic } from './Magnetic';
import { IconChevronDown, IconClose } from './PremiumIcons';
import BarScrims, { useBarTheme } from './BarScrims';
import NomaLogo from './NomaLogo';
import { barShiftY, colorUnder, HERO_SLIDE_EVENT, LIGHT_ABOVE, luminance, readTones, applyToneInk, solidBg } from '../utils/heroTone';
import { useNavActionMotion } from './useNavActionMotion';
import './Navbar.css';
import './HomeContactForm.css';

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'ro', label: 'Română' },
  { code: 'ru', label: 'Русский' },
  { code: 'en', label: 'English' },
];

/* 2026-11-04, cerut de Vlad, după giordanobetti.com: textul iese în sus, iar de jos urcă o
   pătrățică ușor transparentă cu același text scris invers. Eticheta se repetă, deci
   copia e ascunsă cititoarelor de ecran. Mișcarea e în useNavActionMotion.ts, aspectul în Navbar.css (`.nav-act`).
   Aceeași piesă pe linkuri și pe butonul RO; în meniuri se colorează doar literele (`.nav-opt`). */
const ActionLabel = ({ children }: { children: React.ReactNode }) => (
  <span className="nav-act-wrap">
    <span className="nav-act-rel">{children}</span>
    <span className="nav-act-abs" aria-hidden="true">
      <span className="nav-act-abs-text">{children}</span>
    </span>
  </span>
);

const NavAction = ({ to, label, current }: { to: string; label: string; current: boolean }) => (
  <Link to={to} className="nav-act" aria-current={current ? 'page' : undefined}>
    <ActionLabel>{label}</ActionLabel>
  </Link>
);

const TONE_HOLD_MS = 350;

const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  /* homepage: bara e TRANSPARENTĂ cât sliderul pe tot ecranul e sub ea (2026-10-30);
     imediat ce hero-ul iese de sub bară, revine fundalul cafeniu */
  const [overHero, setOverHero] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  /* barele browserului în culoarea meniului cât e deschis (vezi BarScrims.tsx) */
  useBarTheme(isMobileMenuOpen, '#1c1410');
  const [langOpen, setLangOpen] = useState(false);
  /* ca la „Proiecte”: după ce alegi limba lista dispare imediat, chiar dacă mouse-ul stă încă peste ea; revine după ce ieși cu mouse-ul */
  const [langHidden, setLangHidden] = useState(false);
  /* „Proiecte” nu duce nicăieri (cerut 2026-11-16): doar deschide submeniul (hover/focus pe mouse, atingere pe tabletă) */
  const [projOpen, setProjOpen] = useState(false);
  /* după ce alegi o opțiune submeniul dispare ACUM, chiar dacă mouse-ul mai stă peste el sau linkul are focus; revine abia după ce ieși cu mouse-ul */
  const [projHidden, setProjHidden] = useState(false);
  const projRef = useRef<HTMLLIElement | null>(null);
  /* 2026-11-05, cerut: la scroll în jos bara se ridică lin în afara ecranului, iar la scroll în sus (sau când
     ești sus de tot / ai ajuns la capătul paginii) coboară lin la loc. Nu se ascunde cât meniul sau lista de
     limbi e deschisă ori cât tastatura e în bară. */
  const [navHidden, setNavHidden] = useState(false);
  const navHiddenRef = useRef(false);
  const lastY = useRef(0);
  const dirAcc = useRef(0);

  const location = useLocation();
  const { language, setLanguage, t } = useLanguage();
  const isHome = /^\/(ru|en)?\/?$/.test(location.pathname);
  // pagină nouă = bara revine
  useEffect(() => { navHiddenRef.current = false; setNavHidden(false); }, [location.pathname]);

  const langRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const burgerRef = useRef<HTMLButtonElement | null>(null);

  const ticking = useRef(false);
  /* barul rămâne mereu vizibil, ca pe desktop — cerut explicit („nu mai
     dispare cum acuma"). Doar `.scrolled` (umbră mai pronunțată) mai
     depinde de scroll. */
  useEffect(() => {
    lastY.current = window.scrollY;
    const onScroll = () => {
      if (!ticking.current) {
        requestAnimationFrame(() => {
          const y = Math.max(0, window.scrollY);
          setIsScrolled(y > 50);
          setOverHero(y < window.innerHeight - 90);
          // ascunde / arată (cu histerezis: 14px în jos ca să se ascundă, 6px în sus ca să revină)
          const dy = y - lastY.current;
          lastY.current = y;
          dirAcc.current = Math.sign(dy) === Math.sign(dirAcc.current) ? dirAcc.current + dy : dy;
          const atTop = y <= 10;
          const atEnd = y + window.innerHeight >= document.documentElement.scrollHeight - 4;
          let next = navHiddenRef.current;
          if (atTop || atEnd || dirAcc.current <= -6) next = false;
          else if (dirAcc.current >= 14 && y > 90) next = true;
          if (next !== navHiddenRef.current) {
            navHiddenRef.current = next;
            setNavHidden(next);
          }
          ticking.current = false;
        });
        ticking.current = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Navbar adaptiv PESTE TOT (2026-10-31): fiecare link/logo/buton (și lista de limbi) ia
     kaki unde dedesubt e deschis și rămâne alb (amestecul „difference”) unde e închis.
     utils/heroTone.ts citește ce e afișat sub el: poză, clip sau fundal. Recitit la scroll
     (o dată pe cadru), la resize, la pagină nouă, la slide nou și o dată pe secundă
     (zoom-ul lent al sliderului, clipuri, poze care tocmai s-au încărcat). */
  const headerRef = useRef<HTMLElement>(null);
  useNavActionMotion(headerRef);
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const run = () => {
      const els = Array.from(header.querySelectorAll<HTMLElement>('.nav-links-desktop a, .nav-brand a, .lang-toggle, .burger-btn, .lang-option, .lang-dropdown'));
      /* 2026-12-18: întâi DOAR citiri (tonul fiecărui element ținut în `tone`), la final scrierile, o singură dată (vezi readTones în heroTone.ts):
         scrierile printre citiri forțau recalcularea stilului paginii la fiecare element, ~110 ms pe cadru când intra a doua secțiune. */
      const reads = readTones(header, els);
      const tone = new Map<HTMLElement, string>();
      for (const s of reads) tone.set(s.el, s.light ? 'light' : 'dark');
      /* 2026-11-04, cerut: peste poza mare din capul paginii linkurile sunt alb-fumurii, iar pe fond
         simplu kaki. Luminozitatea pozei nu mai decide: pe o poză deschisă ieșea kaki, greu de citit.
         Peste celelalte poze din pagină (bara n-are fundal): tot alb, în afară de cele foarte deschise,
         pe care albul nu s-ar citi. `navPhoto` aprinde voalul închis de sub bară (Navbar.css). */
      const vw = document.documentElement.clientWidth;
      const heroEl = document.getElementById('hps-container');
      let photoCount = 0;
      let visibleCount = 0;
      const shiftY = barShiftY(header); // bara ascunsă la derulare în jos: se citește la poziția ei vizibilă (vezi heroTone.ts, barShiftY)
      for (const e of els) {
        const r0 = e.getBoundingClientRect();
        if (!r0.width || getComputedStyle(e).visibility === 'hidden') continue;
        const r = shiftY ? new DOMRect(r0.left, r0.top - shiftY, r0.width, r0.height) : r0;
        visibleCount++;
        for (const n of document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2)) {
          if (header.contains(n)) continue;
          /* 2026-11-23: ORICE element din slider (poză, fundalul crem al „scenei” care se vede o clipă între două slide-uri, vălul) = „închis” (bej). Înainte
             doar pozele mari contau, iar fundalul crem de sub ele, vizibil în tranziții, făcea linkurile kaki pentru câteva cadre. Ce acoperă sliderul
             (secțiunile care urcă peste el) e deasupra în listă, deci se citește înaintea lui. */
          if (heroEl && heroEl.contains(n)) { tone.set(e, 'dark'); photoCount++; break; }
          if (n instanceof HTMLImageElement || n instanceof HTMLVideoElement) {
            const box = n.getBoundingClientRect();
            /* 2026-11-23, „uneori cade verde și se face deodată albul”: condiția `box.top + scrollY < 120` (poza de sus a paginii) cădea cât sliderul
               fixat (pinned) rămâne sub bară, dar scrollY trece de 120: poza deschisă ieșea „deschis” = kaki peste poză, apoi bej când bara ajungea
               pe verde. Orice poză mare din slider (heroEl) rămâne „închis” (bej), oricât ai derulat. */
            if (box.width >= vw * 0.8 && (box.top + window.scrollY < 120 || (heroEl && heroEl.contains(n)))) {
              tone.set(e, 'dark');
              photoCount++;
              break;
            }
            tone.set(e, luminance(colorUnder(r, header)) > 0.72 ? 'light' : 'dark');
            break;
          }
          const bg = solidBg(n);
          if (bg) {
            tone.set(e, luminance(bg) > LIGHT_ABOVE ? 'light' : 'dark');
            break;
          }
        }
      }
      /* Peste prima secțiune (sliderul de pe homepage) navbarul e MEREU bej cu ramă verde,
         oricare ar fi poza (10-31, cerut). Ce stă peste slider = ton „închis”; după scroll,
         când dedesubt ajunge fondul bej, citirea normală îl face verde. */
      const hero = document.getElementById('hps-container');
      if (hero && getComputedStyle(hero).visibility !== 'hidden') {
        for (const e of els) {
          const r = e.getBoundingClientRect();
          if (!r.width) continue;
          const hit = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2 - shiftY).find((n) => !header.contains(n));
          if (hit && hero.contains(hit)) tone.set(e, 'dark');
        }
      }
      /* UN SINGUR ton pentru tot navbarul (10-31, cerut: „toate linkurile într-o culoare, nu
         haotic”): majoritatea elementelor vizibile. Histerezis: trece pe „deschis” de la 60%
         din elemente pe fond deschis și revine pe „închis” sub 40%, ca să nu sară. */
      /* meniurile închise stau în DOM, dar nu se văd: nu votează tonul */
      const seen = els.filter((e) => (tone.has(e) || e.dataset.tone) && e.getBoundingClientRect().width && getComputedStyle(e).visibility !== 'hidden');
      /* ── de aici doar scrieri (și citiri din dataset, care nu forțează calculul paginii) ── */
      applyToneInk(reads);
      for (const [e, v] of tone) if (e.dataset.tone !== v) e.dataset.tone = v;
      if (visibleCount && photoCount / visibleCount > 0.5) header.dataset.navPhoto = '';
      else delete header.dataset.navPhoto;
      if (!seen.length) return;
      const share = seen.filter((e) => (tone.get(e) ?? e.dataset.tone) === 'light').length / seen.length;
      const was = header.dataset.navTone;
      const next = was === 'light' ? (share < 0.4 ? 'dark' : 'light') : (share >= 0.6 ? 'light' : 'dark');
      /* 2026-11-04, licărit: fără fundal pe bară, spațiul de ~40px dintre două rânduri de poze schimba
         tonul pentru o clipă. Un ton nou se aplică abia dacă ține 350 ms; primul se pune imediat. */
      if (was && next !== was) {
        const now = performance.now();
        if (pendingTone !== next) {
          pendingTone = next;
          pendingSince = now;
          window.clearTimeout(pendingTimer);
          pendingTimer = window.setTimeout(run, TONE_HOLD_MS + 20);
          return;
        }
        if (now - pendingSince < TONE_HOLD_MS) return;
      }
      pendingTone = '';
      /* Rama dispare și crește la loc DOAR când tonul chiar se schimbă (11-02: la refresh și
         la deschiderea listei de limbi animația pornea și ea, rama apărea cu ~0.6s întârziere).
         Prima atribuire nu are tranziție de culoare (`data-tone-ready` vine un cadru după). */
      if (was && next !== was) {
        header.dataset.ringSwap = '';
        window.clearTimeout(swapTimer);
        swapTimer = window.setTimeout(() => { delete header.dataset.ringSwap; }, 1000);
      }
      header.dataset.navTone = next;
      if (!was) requestAnimationFrame(() => requestAnimationFrame(() => { header.dataset.toneReady = ''; }));
    };
    let swapTimer = 0;
    let pendingTone = '';
    let pendingSince = 0;
    let pendingTimer = 0;
    let raf = 0;
    /* 2026-11-22, cerut („scrollul se face greu după câteva secunde”): `run()` citește geometria și `elementsFromPoint` pentru toate elementele barei, deci
       forțează calcul de layout. La fiecare cadru de derulare era prea mult pe telefon; acum cel mult o dată la 120 ms (tonul oricum se aplică abia după
       350 ms de histerezis, deci nu se vede nicio diferență). */
    let lastRun = 0;
    let trail = 0;
    const onScroll = () => {
      if (raf || trail) return;
      const wait = Math.max(0, 120 - (performance.now() - lastRun));
      trail = window.setTimeout(() => {
        trail = 0;
        lastRun = performance.now();
        raf = requestAnimationFrame(() => { raf = 0; run(); });
      }, wait);
    };
    /* Slide-ul nou intră printr-o trecere de 1.8s (opacitate): culorile se schimbă la
       ~0.7s, când poza nouă începe să domine, nu la început, când se vede încă cea veche. */
    let slideTimer = 0;
    const onSlide = () => {
      window.clearTimeout(slideTimer);
      slideTimer = window.setTimeout(run, 700);
    };
    run();
    const late = window.setTimeout(run, 550);
    const tick = window.setInterval(() => { if (!document.hidden) run(); }, 1000);
    window.addEventListener(HERO_SLIDE_EVENT, onSlide);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(trail);
      window.clearTimeout(late);
      window.clearTimeout(slideTimer);
      window.clearTimeout(swapTimer);
      window.clearTimeout(pendingTimer);
      window.clearInterval(tick);
      window.removeEventListener(HERO_SLIDE_EVENT, onSlide);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [location.pathname, langOpen]);

  /* Logo-ul „dansează” la hover/focus (Navbar.css, `.nl-dance`): nu repornește cât încă
     rulează; 1.2s acoperă cea mai întârziată literă (0.24s + 0.86s). */
  const danceLogo = useCallback((e: React.SyntheticEvent<HTMLElement>) => {
    const svg = e.currentTarget.querySelector('svg');
    if (!svg || svg.classList.contains('nl-dance')) return;
    svg.classList.add('nl-dance');
    window.setTimeout(() => svg.classList.remove('nl-dance'), 1200);
  }, []);

  // Add 'nav-closing' class for coordinated CSS navbar fade-in
  const closeMenu = useCallback(() => {
    document.documentElement.classList.add('nav-closing');
    // Fast coordinated reveal
    const timer = setTimeout(() => {
      document.documentElement.classList.remove('nav-closing');
    }, 300);
    setIsMobileMenuOpen(false);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isMobileMenuOpen) closeMenu();
    else setIsMobileMenuOpen(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;

    if (isMobileMenuOpen) {
      html.style.overflow = 'hidden';
      body.style.overflow = 'hidden';
      body.style.touchAction = 'none';
      body.setAttribute('data-menu-open', 'true');
    } else {
      html.style.overflow = '';
      body.style.overflow = '';
      body.style.touchAction = '';
      body.removeAttribute('data-menu-open');
    }

    return () => {
      html.style.overflow = '';
      body.style.overflow = '';
      body.style.touchAction = '';
      body.removeAttribute('data-menu-open');
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMobileMenuOpen) {
        closeMenu();
        burgerRef.current?.focus();
      }
    };

    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isMobileMenuOpen, closeMenu]);

  /* NU seta document.documentElement.style.backgroundColor aici — era rămas
     dintr-o strategie veche (bandă solidă cafenie pt. bara iOS), eliminată
     de peste tot altundeva (.ios-bar-backdrop șters din App.tsx/index.css,
     vezi [[feedback_ios_safari_bars_principle]]: „Strategia A nu mai e
     folosită NICĂIERI"), dar uitată aici. Efectul: la overscroll pe telefon
     (scroll jos, apoi înapoi sus), se vedea fundalul întunecat prin spatele
     paginii — bug găsit și reparat explicit („ecranul se face cafeniu
     închis"). Vechea bandă de sus avea propriul element,
     neafectat de asta. */

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };

    const onOutsideProj = (e: MouseEvent) => {
      if (projRef.current && !projRef.current.contains(e.target as Node)) setProjOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') setProjOpen(false); };

    /* 2026-12-17, Vlad: „când apăs Proiecte, nu aleg nimic și dau scroll, meniul nu se închide, asta nu e normal”. La derulare se închid
       ambele meniuri (Proiecte și limba). Dacă mouse-ul e încă peste ele, `:hover` le-ar ține deschise: `is-hidden` le ascunde până iese
       mouse-ul (aceeași stare ca după alegerea unei opțiuni). Pragul de 4 px: o tresărire a paginii la deschidere nu le închide. */
    let menuY = window.scrollY;
    const onScrollClose = () => {
      const y = window.scrollY;
      if (Math.abs(y - menuY) < 4) return;
      menuY = y;
      setProjOpen(false);
      setLangOpen(false);
      if (projRef.current?.matches(':hover')) setProjHidden(true);
      if (langRef.current?.matches(':hover')) setLangHidden(true);
    };
    window.addEventListener('scroll', onScrollClose, { passive: true });

    document.addEventListener('mousedown', onOutside);
    document.addEventListener('mousedown', onOutsideProj);
    document.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('scroll', onScrollClose);
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('mousedown', onOutsideProj);
      document.removeEventListener('keydown', onEsc);
    };
  }, []);

  // la pagină nouă submeniul se închide
  useEffect(() => { setProjOpen(false); }, [location.pathname]);

  const handleLangSelect = useCallback(
    (lang: Language) => {
      setLanguage(lang);
      setLangOpen(false);
      setLangHidden(true);
      (document.activeElement as HTMLElement | null)?.blur?.();
    },
    [setLanguage],
  );

  /* 2026-12-18 (Vlad: „câteodată trebuie să apăs de 2 ori ca să se deschidă”). Pagina vine gata desenată din HTML, dar butonul răspunde abia după ce
     React se leagă de ea; o apăsare în acest interval se pierdea. Scriptul mic din index.html ține minte apăsarea, iar aici meniul se deschide imediat. */
  useEffect(() => {
    const w = window as unknown as { __nomaReady?: boolean; __nomaMenuTap?: boolean };
    w.__nomaReady = true;
    if (w.__nomaMenuTap) { w.__nomaMenuTap = false; setIsMobileMenuOpen(true); }
  }, []);

  const toggleMenu = useCallback(() => {
    setIsMobileMenuOpen(prev => {
      if (prev) {
        // Closing: fast coordinated reveal
        document.documentElement.classList.add('nav-closing');
        setTimeout(() => {
          document.documentElement.classList.remove('nav-closing');
        }, 300);
      }
      return !prev;
    });
  }, []);

  // Linkurile din meniu rămân pe limba curentă la navigare internă (ex. pe
  // /ru/, „Portofoliu" duce la /ru/portofoliu, nu la /portofoliu).
  /* 2026-11-11, cerut: ordinea Acasă, Despre noi, Proiecte, Renovări, Prețuri, Contact. Blogul rămâne doar în footer.
     „Prețuri” duce la /servicii (pachetele cu prețuri), „Renovări” la /renovare, „Proiecte” la /portofoliu. 3 + 3 de-o parte și de alta a logoului. */
  const navLinks = [
    { to: withLang('/', language), label: t.nav.home, i: 1 },
    { to: withLang('/despre', language), label: t.nav.about, i: 2 },
    { to: withLang('/portofoliu', language), label: t.nav.navProjects, i: 3 },
    { to: withLang('/renovare', language), label: t.nav.navRenovations, i: 4 },
    { to: withLang('/servicii', language), label: t.nav.navPrices, i: 5 },
    /* 2026-12-18, cerut de Vlad: „Dicționar” după „Prețuri” (ce înseamnă fiecare cuvânt din pachete). 3 linkuri în stânga logoului, 4 în dreapta. */
    { to: withLang('/dictionar', language), label: t.nav.navDictionary, i: 6 },
    { to: withLang('/contact', language), label: t.nav.contact, i: 7 },
  ];
  /* 2026-11-16, cerut: „Proiecte” are două pagini, design rezidențial și design comercial, nu una cu ambele. Pe desktop, submeniu la hover/focus
     (clasele din .nav-has-sub, Navbar.css: aceleași ca lista de limbi, deci tonul adaptiv vine gratis); pe telefon, două linkuri în meniul mare. */
  const projectsTo = withLang('/portofoliu', language);
  const projectLinks = [
    { to: projectsTo, label: t.nav.navResidential },
    { to: withLang('/portofoliu/comercial', language), label: t.nav.navCommercial },
  ];
  /* acordeonul „Proiecte” din meniul mare: se deschide singur doar dacă ești deja pe o pagină de proiecte; se închide odată cu meniul */
  const [mobProjOpen, setMobProjOpen] = useState(false);
  /* 2026-11-21, cerut: la acordeon, linkurile de deasupra rămân pe loc, doar cele de sub el coboară. Meniul e centrat vertical, deci o creștere ar fi urcat totul.
     La deschiderea meniului (acordeon închis) măsor unde stă antetul și fixez blocul de sus la exact acea poziție (`pinTop`): aspectul închis e identic, dar blocul crește doar în jos. */
  const [pinTop, setPinTop] = useState<number | null>(null);
  const overlayHeaderRef = useRef<HTMLElement | null>(null);
  /* fixează blocul exact unde îl vede acum utilizatorul (centrat), chiar în clipa deschiderii acordeonului: nicio săritură */
  const pinNow = useCallback(() => {
    const el = overlayHeaderRef.current;
    if (el) setPinTop((cur) => (cur === null ? Math.round(el.getBoundingClientRect().top) : cur));
  }, []);
  useEffect(() => {
    setPinTop(null);
    if (!isMobileMenuOpen) { setMobProjOpen(false); return undefined; }
    if (!projectLinks.some((p) => p.to === location.pathname)) return undefined;
    /* pe o pagină de proiecte acordeonul se deschide singur, după ce meniul s-a așezat */
    const id = window.setTimeout(() => { pinNow(); setMobProjOpen(true); }, 250);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobileMenuOpen]);

  return (
    <>
      <header
        ref={headerRef}
        className={[
          'noma-header',
          isScrolled ? 'scrolled' : '',
          // navbar transparent și adaptiv pe toate paginile (Navbar.css, `.nav-adaptive`)
          'nav-adaptive',
          // doar coborârea conținutului barei cât stă peste sliderul de pe homepage
          isHome && overHero ? 'home-clear' : '',
          isMobileMenuOpen ? 'nav-open' : '',
          navHidden && !isMobileMenuOpen && !langOpen ? 'nav-hidden' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div className="nav-photo-veil" aria-hidden="true" />
        <nav className="noma-nav-shell" aria-label={t.nav.mainNavAria}>
          <div className="nav-container">
            {/* VARIANTA „logo la mijloc” (2026-10-30, după polyart.design): linkurile
                împărțite 3 + 3 de-o parte și de alta a logo-ului, limba la capătul din
                dreapta. Varianta clasică (NOMA în stânga, linkurile în dreapta) e
                arhivată în ~/tools/arhiva-noma/navbar-clasic. */}
            <ul className="nav-links-desktop nav-links-left">
              {navLinks.slice(0, 3).map(({ to, label }) => (
                <li
                  key={to}
                  className={to === projectsTo ? `nav-has-sub${projOpen ? ' is-open' : ''}${projHidden ? ' is-hidden' : ''}` : undefined}
                  ref={to === projectsTo ? projRef : undefined}
                  onMouseLeave={to === projectsTo ? () => setProjHidden(false) : undefined}
                >
                  {to === projectsTo ? (
                    /* fără href: nu navighează; același aspect ca celelalte linkuri (`.nav-links-desktop a`) */
                    <a
                      className="nav-act"
                      role="button"
                      tabIndex={0}
                      aria-haspopup="menu"
                      aria-expanded={projOpen}
                      aria-current={projectLinks.some((p) => p.to === location.pathname) ? 'page' : undefined}
                      onClick={(e) => { e.preventDefault(); setProjHidden(false); setProjOpen((o) => !o); }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setProjOpen((o) => !o); }
                      }}
                    >
                      <ActionLabel>{label}</ActionLabel>
                    </a>
                  ) : (
                    <NavAction to={to} label={label} current={location.pathname === to} />
                  )}
                  {to === projectsTo && (
                    <div className="lang-dropdown nav-sub-dropdown" role="menu" aria-label={label}>
                      {projectLinks.map((p) => (
                        <Link
                          key={p.to}
                          to={p.to}
                          className="lang-option"
                          role="menuitem"
                          aria-current={location.pathname === p.to ? 'page' : undefined}
                          onClick={(e) => { setProjOpen(false); setProjHidden(true); e.currentTarget.blur(); }}
                        >
                          <span className="nav-opt">{p.label}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>

            <div className="nav-brand">
              <Link
                to={withLang('/', language)}
                aria-label="NOMA Design"
                onClick={e => {
                  if (window.location.pathname === withLang('/', language)) {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                onMouseEnter={danceLogo}
                onFocus={danceLogo}
              >
                {/* 2026-12-17, cerut de Vlad: „la logo tot faceți așa contur fin”, ca la linkuri: 0.3 unități ≈ 0,44 px pe laptop (era 0.55 ≈ 0,8 px) */}
                <NomaLogo className="brand-logo" outline={0.3} outlinePhone={0.34} />
              </Link>
            </div>

            <div className="nav-center-right">
              <ul className="nav-links-desktop nav-links-right">
                {navLinks.slice(3).map(({ to, label }) => (
                  <li key={to}>
                    <NavAction to={to} label={label} current={location.pathname === to} />
                  </li>
                ))}
              </ul>

              {/* 2026-11-04, cerut: lista se deschide la trecerea mouse-ului, ca meniul Servicii
                  (CSS: .lang-switcher). `langOpen` rămâne pentru atingere, unde nu există hover. */}
              <div
                className={`lang-switcher nav-has-sub${langOpen ? ' is-open' : ''}${langHidden ? ' is-hidden' : ''}`}
                ref={langRef}
                onMouseLeave={() => setLangHidden(false)}
              >
                <button
                  className="lang-toggle nav-act"
                  type="button"
                  onClick={() => {
                    setLangHidden(false);
                    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) setLangOpen(prev => !prev);
                  }}
                  aria-label={`${language.toUpperCase()}, Select language`}
                  aria-expanded={langOpen}
                >
                  <ActionLabel>
                    <span className="lang-code">{language.toUpperCase()}</span>
                    <IconChevronDown
                      className={`lang-chevron ${langOpen ? 'open' : ''}`}
                      size={12}
                      strokeWidth={2.2}
                    />
                  </ActionLabel>
                </button>

                <div className="lang-dropdown" role="listbox">
                  {LANGUAGES.map(l => (
                    <button
                      key={l.code}
                      className={`lang-option ${language === l.code ? 'active' : ''}`}
                      type="button"
                      role="option"
                      aria-selected={language === l.code}
                      onClick={() => handleLangSelect(l.code)}
                    >
                      <span className="nav-opt">{l.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              ref={burgerRef}
              className="burger-btn"
              type="button"
              aria-label={isMobileMenuOpen ? t.nav.closeMenuAria : t.nav.openMenuAria}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-nav-overlay"
              onClick={toggleMenu}
            >
              <span className="burger-line" aria-hidden="true" />
              <span className="burger-line" aria-hidden="true" />
              <span className="burger-line" aria-hidden="true" />
            </button>
          </div>
        </nav>
      </header>

      <div
        id="mobile-nav-overlay"
        ref={overlayRef}
        className={`nav-overlay ${isMobileMenuOpen ? 'active' : ''}`}
        aria-hidden={!isMobileMenuOpen}
        role="dialog"
        aria-modal="true"
        aria-label={t.nav.mobileMenuAria}
      >
        {/* sus: #1c1410 (--noma-overlay-panel-1), jos: #241a12 (--noma-overlay-panel-4),
            capetele gradientului meniului */}
        <BarScrims top="#1c1410" bottom="#241a12" />
        <div
          className="nav-overlay-inner"
          style={{ contain: 'layout style', ...(pinTop !== null ? { justifyContent: 'flex-start', paddingTop: pinTop } : null) }}
        >
          <button
            className="overlay-close"
            type="button"
            onClick={closeMenu}
            aria-label={t.nav.closeMenuAria}
            tabIndex={isMobileMenuOpen ? 0 : -1}
          >
            <IconClose size={24} strokeWidth={1.6} simple />
          </button>
          <header ref={overlayHeaderRef} className="overlay-header" aria-hidden="true">
            {/* 2026-11-25, cerut: doar logoul „noma”, mai mare (fără „design”) */}
            <span className="overlay-brand"><NomaLogo className="overlay-brand-logo" /></span>
            <span className="overlay-location">{t.overlay.location}</span>
          </header>

          <nav className="overlay-nav" aria-label={t.nav.mainMenuAria}>
            <div className="nav-separator" aria-hidden="true" />
            {navLinks.map(({ to, label, i }, k) =>
              to === projectsTo ? (
                /* 2026-11-21, cerut: „Proiecte” = acordeon (ca submeniul din navbarul de desktop): părintele nu navighează, dedesubt Rezidențiale și Comerciale */
                <div key={`${to}-${k}`} className={`nav-acc${mobProjOpen ? ' is-open' : ''}`}>
                  <button
                    type="button"
                    className="nav-link nav-acc-toggle"
                    style={{ '--i': i } as React.CSSProperties}
                    aria-expanded={mobProjOpen}
                    aria-controls="overlay-projects-sub"
                    aria-current={projectLinks.some((p) => p.to === location.pathname) ? 'page' : undefined}
                    onClick={() => { pinNow(); setMobProjOpen((o) => !o); }}
                    tabIndex={isMobileMenuOpen ? 0 : -1}
                  >
                    <span className="nav-link-inner">
                      {label}
                      <IconChevronDown className="nav-acc-chevron" size={14} strokeWidth={1.8} />
                    </span>
                  </button>
                  <div className="nav-acc-panel" id="overlay-projects-sub" aria-hidden={!mobProjOpen}>
                    <div className="nav-acc-panel-inner">
                      {projectLinks.map((p) => (
                        <Link
                          key={p.to}
                          to={p.to}
                          className="nav-link nav-sublink"
                          aria-current={location.pathname === p.to ? 'page' : undefined}
                          tabIndex={isMobileMenuOpen && mobProjOpen ? 0 : -1}
                        >
                          <span className="nav-link-inner">{p.label}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  key={`${to}-${k}`}
                  to={to}
                  className="nav-link"
                  style={{ '--i': i } as React.CSSProperties}
                  aria-current={location.pathname === to ? 'page' : undefined}
                  tabIndex={isMobileMenuOpen ? 0 : -1}
                >
                  <span className="nav-link-inner">{label}</span>
                </Link>
              ),
            )}
            <div className="nav-separator" aria-hidden="true" />
          </nav>

          <div className="overlay-cta">
            <p>{t.overlay.ctaText}</p>
            <Magnetic strength={0.2}>
              <Link
                to={withLang('/contact', language)}
                className="btn-submit-modern"
                style={{ display: 'inline-flex' }}
                tabIndex={isMobileMenuOpen ? 0 : -1}
              >
                {t.overlay.ctaButton}
              </Link>
            </Magnetic>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;