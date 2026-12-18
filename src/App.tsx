import { useEffect, useRef, Suspense, useCallback } from 'react';
import { AnimatePresence, LazyMotion } from 'framer-motion';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { useSwipeBack } from './utils/useSwipeBack';
import { peekListReturn, clearListReturn } from './utils/listReturn';
import { DETAIL_RE, saveLeave, peekLeave, saveOrigin, peekOrigin, clearOrigin, type Origin } from './utils/navOrigin';
import type { RouteRecord } from 'vite-react-ssg';
import { LanguageProvider, stripLangPrefix } from './i18n/LanguageContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SiteMeta from './components/SiteMeta';
import { useBarTheme } from './components/BarScrims';
import MessengerWidget from './components/MessengerWidget';
import FloatCta from './components/FloatCta';
import CookieConsent from './components/CookieConsent';
import { initScrollAnimations } from './utils/scrollAnimations';
import { PortfolioProvider } from './context/PortfolioContext';
import type Lenis from 'lenis';

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/* ═══════════════════════════════════════════════════════════════
   PRERENDERING (vite-react-ssg) — de ce arată fișierul ăsta așa

   Site-ul era SPA pur: `dist/` conținea UN singur index.html, cu
   `<body><div id="root"></div></body>`. Măsurat pe live, ca GPTBot:
   toate cele 39 de rute din sitemap întorceau 0 caractere de text și
   titlul homepage-ului. Googlebot randează JS și vedea conținutul, dar
   crawlerele AI (GPTBot, ClaudeBot, PerplexityBot) NU randează — pentru
   ele site-ul era o pagină goală, iar canonical/hreflang/title per pagină
   (scrise prin react-helmet-async) nu existau deloc.

   Acum build-ul rulează prin `vite-react-ssg build`, care randează fiecare
   rută în Node și scrie HTML complet. Trei consecințe asupra structurii:

   1. NU MAI EXISTĂ <BrowserRouter> ȘI <HelmetProvider> AICI.
      Le furnizează vite-react-ssg, pe AMBELE părți (la generare, cu un
      `context` din care citește tagurile; la hidratare, în browser).
      Un HelmetProvider imbricat aici ar crea un context React NOU, iar
      <Helmet> din pagini ar scrie în el ⇒ generatorul n-ar mai găsi
      nimic și HTML-ul static ar rămâne fără meta per pagină.

   2. PAGINILE SE ÎNCARCĂ PRIN `lazy` DE RUTĂ, NU PRIN React.lazy().
      React.lazy() nesuspendat randează fallback-ul <Suspense> la
      generare ⇒ în HTML-ul static ar ajunge spinner-ul, nu pagina.
      `lazy` de rută e AȘTEPTAT de router înainte de randare, deci
      conținutul real ajunge în HTML. Code-splitting-ul rămâne intact:
      fiecare pagină e tot un chunk separat.

   3. <Routes>/<Route> au devenit config de rute + <Outlet/> în Layout.
      Toată logica delicată (ScrollToTop eșalonat, Lenis, --app-vh,
      initScrollAnimations) e NESCHIMBATĂ — doar mutată în Layout, care
      rămâne montat între navigări, exact ca vechiul AppContent.
═══════════════════════════════════════════════════════════════ */

/* fetch-ul chunk-ului homepage pornește IMEDIAT (la evaluarea modulului),
   în paralel cu restul boot-ului — nu abia când React ajunge să randeze
   ruta (lazy singur = cascadă: parse main → render → fetch chunk → render
   Home, simțită ca „nu sunt încărcate toate elementele" la prima vizită).
   Split-ul rămâne intact: pe /servicii etc. promisiunea asta nu pornește.
   Păzit cu `typeof window` — la generare rulează în Node, fără window. */
const importHome = () => import('./pages/Home');
if (
  typeof window !== 'undefined' &&
  ['/', '/ru', '/ru/', '/en', '/en/'].includes(window.location.pathname)
) {
  importHome();
}

/* React Router vrea din `lazy` un obiect cu cheia `Component`; paginile
   proiectului exportă `default`. Adaptorul ăsta face traducerea într-un
   singur loc, ca fiecare rută să rămână o linie. */
const page = (loader: () => Promise<{ default: React.ComponentType }>) => async () => {
  const { default: Component } = await loader();
  return { Component };
};

function PageLoader() {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#e8dcc0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          border: '2px solid rgba(184,149,106,0.25)',
          borderTop: '2px solid #b8956a',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }}
      />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function ScrollToTop({ onRouteChange, lenisRef }: { onRouteChange: () => void; lenisRef: React.RefObject<Lenis | null> }) {
  const { pathname, state } = useLocation();
  const navType = useNavigationType();
  const isFirst = useRef(true);
  /* citite din ref în efect: starea de navigare nu trebuie să repornească efectul de scroll */
  const navRef = useRef({ state, navType });
  navRef.current = { state, navType };

  /* la orice click, înainte de navigare: pagina curentă + cât e derulată (navOrigin.ts) */
  useEffect(() => {
    document.addEventListener('click', saveLeave, { capture: true, passive: true });
    return () => document.removeEventListener('click', saveLeave, { capture: true });
  }, []);

  /* 2026-09-14 (raportat: „homepage foarte buguit la scroll" — găsit la
     `npm run build`, nu la ochi): era `useLayoutEffect`. React avertizează
     explicit „useLayoutEffect does nothing on the server... mismatch între
     UI-ul inițial nehidratat și cel intenționat" — exact clasa de eroare
     #418/#423 confirmată în consolă pe Home/Servicii/Portofoliu (identică
     pe toate trei, deci dintr-o componentă comună — ScrollToTop e randată
     în AppShell, pe orice rută). Efectul nu întoarce alt JSX în funcție de
     server/client (componenta e `return null` mereu), deci `useEffect`
     (rulează după hidratare, nu înainte de vopsire) e sigur aici — codul
     oricum are deja resetări eșalonate (rAF + 60ms + 200ms) tocmai pentru
     că un singur reset sincron nu era suficient de robust; un cadru în plus
     până pornește nu schimbă nimic vizibil. */
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

    /* Un singur `scrollTo(0,0)` sincron NU e suficient în unele browsere
       in-app (confirmat: Telegram) — raportat explicit: „schimb pagina și
       pagina la care ajung e deja scrolluită", exact simptomul unei
       restaurări de scroll care sosește DUPĂ acest efect (fie din bfcache-ul
       propriu al WebView-ului, fie din Lenis, care mai are un cadru de
       inerție/velocitate de scurs chiar și cu `immediate:true`). Fix:
       resetăm de mai multe ori, eșalonat — imediat, apoi la următorul cadru
       de randare, apoi puțin mai târziu — ca orice restaurare întârziată să
       fie suprascrisă, nu doar prima încercare.

       CONFIRMAT pe telefon (2026-08-22): la un tap pe un card din portofoliu
       imediat DUPĂ un scroll cu degetul, staggering-ul de mai sus tot nu
       era destul — momentum scroll-ul NATIV (inerția fizică a OS-ului, nu
       ceva controlat de Lenis/JS) continuă să livreze cadre de scroll pe
       orice e montat în DOM, indiferent câte ori suprascriu `scrollTop`
       între ele. Singurul mod sigur de a-l opri e să dezactiv scroll-ul
       fizic o clipă (`overflow:hidden`) — asta forțează browserul să
       anuleze animația de inerție — abia apoi resetez poziția și eliberez
       scroll-ul. Eliberat după 2 cadre de randare (impercetibil ca durată,
       sub pragul unei tranziții de pagină), NU pe `pathname` vechi la
       unmount — dacă userul navighează din nou f. rapid, cleanup-ul
       restaurează `overflow`-ul dinaintea acestei rute, nu-l lasă blocat. */
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';

    const releaseScrollLock = () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
    };

    /* Întoarcere în lista de proiecte din săgeata unui proiect (sau din Înapoi): în loc de 0, cardul de unde am plecat la aceeași
       înălțime în ecran. Cardul poate apărea cu puțină întârziere (tranziția dintre pagini), de aceea mai încercăm de câteva ori. */
    const isList = /(^|\/)portofoliu(\/comercial)?\/?$/.test(pathname);
    const isDetail = DETAIL_RE.test(pathname);
    /* intrarea pe un proiect dintr-o pagină care nu e proiect: o ținem minte ca origine (săgeata din proiect duce înapoi acolo) */
    if (isDetail && !isFirst.current) {
      const leave = peekLeave();
      if (leave && leave.path !== pathname && !DETAIL_RE.test(leave.path)) saveOrigin(leave);
    }
    const nav = navRef.current;
    const st = nav.state as { restoreProjectId?: number; restoreOrigin?: Origin } | null;
    const origin = isDetail ? null : peekOrigin();
    const saved = isList ? peekListReturn() : null;
    const restore = saved && (nav.navType === 'POP' || st?.restoreProjectId === saved.id) ? saved : null;
    /* alte pagini (home etc.): la aceeași poziție în care eram, doar dacă vin din săgeata proiectului sau din Înapoi */
    const yTarget = !restore && origin && origin.path === pathname && (nav.navType === 'POP' || st?.restoreOrigin?.path === pathname) ? origin.y : null;
    const hasRestore = restore !== null || yTarget !== null;
    /* folosit o singură dată; șters cu întârziere și FĂRĂ să fie legat de cleanup (StrictMode rulează efectul de două ori în dev) */
    if (isList) window.setTimeout(clearListReturn, 1500);
    if (!isDetail) window.setTimeout(clearOrigin, 1500);
    /* Poziția cardului în document, FĂRĂ transformările animațiilor de intrare (getBoundingClientRect le-ar include). */
    const docTop = (el: HTMLElement) => {
      let y = 0;
      let n: HTMLElement | null = el;
      while (n) { y += n.offsetTop; n = n.offsetParent as HTMLElement | null; }
      return y;
    };
    const restoreTop = (): number | null => {
      if (restore) {
        const el = document.getElementById(`project-${restore.id}`);
        return el ? Math.max(0, docTop(el) - restore.offset) : null;
      }
      if (yTarget !== null) {
        /* pagina trebuie să fie deja destul de înaltă (home își construiește secțiunile la montare) */
        return document.documentElement.scrollHeight - window.innerHeight >= yTarget - 2 ? yTarget : null;
      }
      return null;
    };

    const jump = (top: number) => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(top, { immediate: true, force: true });
      }
      /* CAUZA REALĂ a scroll-ului vizibil pe mobil: `html` are global
         `scroll-behavior: smooth` (index.css). `scrollTo(0, 0)` — sintaxa
         cu doi parametri, FĂRĂ `behavior` explicit — moștenește acel
         smooth și ANIMEAZĂ vizibil de la poziția veche la 0, în loc să
         sară instant. Pe desktop nu se vedea pentru că Lenis (linia de
         mai sus) prinde controlul primul, cu `immediate:true`; pe mobil
         Lenis e dezactivat (App.tsx), deci acest `scrollTo` rula singur,
         needeghizat. `behavior: 'instant'` ignoră explicit CSS-ul. */
      window.scrollTo({ top, left: 0, behavior: 'instant' });
      html.scrollTop = top;
      body.scrollTop = top;
    };
    const reset = () => jump(0);

    const rafIds: number[] = [];
    const timers: number[] = [];
    let observer: MutationObserver | null = null;

    if (hasRestore) {
      /* ÎNTOARCERE (2026-11-16, „tremură ecranul”): pagina listei apare după o clipă (se încarcă bucata ei de cod; între timp se vede
         încărcătorul), iar înainte resetam la 0 și abia apoi săream la poziția salvată ⇒ se vedeau 2-3 poziții una după alta.
         Acum NU resetez la 0: aștept să apară cardul (MutationObserver rulează înainte de primul cadru desenat), sar o singură dată și
         doar corectez dacă după încărcarea pozelor poziția a alunecat cu > 2 px. Dacă cardul nu apare în 1,5 s: sus, ca înainte. */
      /* Deasupra cardului mai rulează animații de intrare (titlul paginii, pozele cărora li se fixează înălțimea): poziția cardului în
         pagină alunecă ~40 px în prima secundă. Cât timp se mișcă, ținem cardul la aceeași înălțime în ecran, câte o corecție pe cadru
         (rAF rulează înainte de desen, deci nu se vede), până se liniștește pagina (~0,4 s fără mișcare, maxim 2 s) sau până atinge
         userul ecranul. */
      const finish = () => {
        observer?.disconnect();
        observer = null;
        rafIds.push(requestAnimationFrame(() => rafIds.push(requestAnimationFrame(releaseScrollLock))));
        let still = 0;
        const t0 = performance.now();
        let userTouched = false;
        const stop = () => { userTouched = true; };
        const evs = ['wheel', 'touchstart', 'keydown', 'mousedown'] as const;
        evs.forEach((e) => window.addEventListener(e, stop, { passive: true, once: true }));
        const follow = () => {
          const t = restoreTop();
          if (t !== null && Math.abs(window.scrollY - t) > 0.5) { jump(t); still = 0; } else still++;
          if (userTouched || still > 24 || performance.now() - t0 > 2000) {
            evs.forEach((e) => window.removeEventListener(e, stop));
            return;
          }
          rafIds.push(requestAnimationFrame(follow));
        };
        rafIds.push(requestAnimationFrame(follow));
      };
      const tryApply = () => {
        const t = restoreTop();
        if (t === null) return false;
        jump(t);
        finish();
        return true;
      };
      if (!tryApply()) {
        observer = new MutationObserver(() => { tryApply(); });
        observer.observe(document.body, { childList: true, subtree: true });
        timers.push(window.setTimeout(() => {
          if (!observer) return;
          observer.disconnect();
          observer = null;
          if (yTarget !== null) jump(yTarget); else reset();
          releaseScrollLock();
        }, 1500));
      }
    } else {
      reset();
      rafIds.push(
        requestAnimationFrame(() => {
          reset();
          rafIds.push(
            requestAnimationFrame(() => {
              reset();
              releaseScrollLock();
            })
          );
        })
      );
      timers.push(window.setTimeout(reset, 60), window.setTimeout(reset, 200));
    }

    return () => {
      rafIds.forEach((id) => cancelAnimationFrame(id));
      timers.forEach((id) => clearTimeout(id));
      observer?.disconnect();
      releaseScrollLock();
    };
  }, [pathname, lenisRef]);

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    const timer = setTimeout(onRouteChange, 120);
    return () => clearTimeout(timer);
  }, [pathname, onRouteChange]);

  return null;
}

/* Cadrul comun al site-ului (Navbar/Footer/widget + toată logica de scroll
   și animații). Randat ca `element` al rutei rădăcină ⇒ rămâne montat la
   navigările client-side, exact ca vechiul AppContent; paginile intră prin
   <Outlet/> în locul vechiului <Routes>. */
function AppShell() {
  useSwipeBack(); /* telefon: glisare spre dreapta = înapoi, pe tot site-ul (utils/useSwipeBack.ts) */
  const cleanupRef = useRef<(() => void) | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const { pathname } = useLocation();

  /* Lenis smooth scroll — dezactivat pe mobil (interferă cu scroll nativ) ȘI
     pe /curs (motivul, mai jos). */
  /* /curs — 2026-09-27, cerut explicit: „pe telefon se mișcă perfect, faceți
     și pe desktop la fel". Singura diferență dintre cele două era Lenis
     (oprit sub 768px). Pagina are clipuri ambientale, blur-uri, parallax și
     carduri cu glow — scroll-ul sub-pixel al lui Lenis (incremente de
     fracțiuni de pixel) le forța recompunerea la fiecare cadru. Scroll-ul
     nativ al browserului (neted oricum pe desktop, cu inerție de OS) = exact
     comportamentul de pe telefon. Restul site-ului rămâne pe Lenis. */
  const isCursRoute = pathname === '/curs';
  useEffect(() => {
    const isMobile = window.innerWidth < 768;
    if (isMobile || isCursRoute) return;

    /* `lerp`, NU `duration` + `easing` (2026-09-01 — raportat: „pe desktop
       când dau scroll parcă e lag"). Cele două moduri ale lui Lenis se
       exclud reciproc și se simt COMPLET diferit:
       - `duration: 1.4` = fiecare tick de rotiță pornește o animație eased
         de 1.4 SECUNDE spre destinație. Pagina continuă să alunece mult
         după ce ai oprit degetul ⇒ senzația de „input-ul meu și ecranul nu
         sunt legate", pe care userul o descrie ca „lag". Nu e o problemă de
         performanță (cadrele erau bune), e latență de design.
       - `lerp: 0.1` = interpolare per-cadru spre poziția reală, normalizată
         de Lenis pt. rata de cadre. Urmărește input-ul STRÂNS (răspuns
         imediat), dar tot cu inerție fină ⇒ „smooth", nu „floaty".
       0.1 e valoarea implicită Lenis; mai mic = mai lung/mai moale, mai
       mare = mai sec/mai aproape de scroll nativ.
       Toate `scrollTo` din proiect folosesc `immediate: true` (verificat:
       App.tsx ScrollToTop), deci nu depind de duration/
       easing — schimbarea afectează DOAR senzația de scroll cu rotița. */
    /* Import dinamic (2026-10-11): Lenis (~18KB) era în pachetul principal și
       se descărca și pe telefon, unde nu rulează niciodată. Acum e o bucată
       separată, cerută doar aici (desktop, nu /curs). */
    let lenis: Lenis | null = null;
    let rafId = 0;
    let cancelled = false;
    import('lenis').then(({ default: LenisCtor }) => {
      if (cancelled) return;
      lenis = new LenisCtor({
        lerp: 0.1,
        smoothWheel: true,
      });
      lenisRef.current = lenis;
      // Expunem instanța global ca modalele/overlay-urile să poată opri scroll-ul
      // smooth (overflow:hidden NU oprește Lenis, pentru că Lenis derulează programatic).
      window.__lenis = lenis;

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      lenis?.destroy();
      lenisRef.current = null;
      window.__lenis = undefined;
    };
    /* Dependențele sunt DOAR flagurile de rută (nu `pathname`) — altfel Lenis
       s-ar distruge și recrea la fiecare navigare de pe tot site-ul. Așa,
       se reface o singură dată, la intrarea/ieșirea din /curs. */
  }, [isCursRoute]);

  /* Lock manual pt. unitatea de viewport (--app-vh), NU vh/svh/dvh nativ din
     CSS — în browsere in-app (confirmat: cel din Telegram, la fel ca WKWebView-ul
     Instagram) chiar și svh/dvh se recalculează LIVE la fiecare apariție/
     dispariție a barei de jos a browserului, exact ca vechiul vh buggy dinainte
     să existe aceste unități — asta făcea desenul din secțiunea „Ai nevoie de
     un proiect?" să se micșoreze și pagina să „sară" la scroll. Fix robust
     (identic cu --cl-vh de pe /curs, mutat aici la nivel global ca orice
     pagină să-l poată folosi): măsurăm noi 1% din window.innerHeight O SINGURĂ
     dată la mount, punem valoarea într-o variabilă CSS în px, și recalculăm
     DOAR dacă lățimea s-a schimbat cu adevărat (rotire telefon) — niciodată
     doar pt. că înălțimea a fluctuat (bara care apare/dispare). Folosire în
     CSS: `calc(var(--app-vh, 1svh) * 100)` în loc de `100svh`. */
  /* 2026-11-22, cerut („în aplicația Google, prima secțiune se bugește: pozele se fac mai mari și mai mici după bara browserului”): în browserele in-app
     (aplicația Google, Telegram, Instagram) `lvh/svh/dvh` se recalculează LIVE cu bara, iar hero-ul folosea `max(--app-vh, 100lvh)`, deci se redimensiona
     la fiecare apariție/dispariție a barei. Acum hero-ul folosește DOAR `--app-vh`, iar pe ecrane tactile `--app-vh` doar CREȘTE (cel mai înalt `innerHeight`
     văzut, cu lățimea neschimbată): se poate mări o singură dată când bara se strânge prima oară, niciodată nu se micșorează la loc și nu oscilează.
     Pe desktop urmărește fereastra ca înainte. Rotirea (lățime nouă) resetează valoarea. */
  useEffect(() => {
    const touch = window.matchMedia('(hover: none)').matches;
    /* 2026-12-02 (cerut: „pe Safari, când bara se micșorează, se modifică dimensiunile pozelor; bara trebuie să stea PESTE poză”): la încărcare, cu bara
       Safari întinsă, innerHeight e mai mic, iar la prima derulare crește o dată => hero-ul și pozele se redimensionau. `100lvh` = înălțimea cu barele
       strânse, deci valoarea FINALĂ, cunoscută de la început: o măsor O SINGURĂ dată într-un element-sondă (fix, invizibil) și o folosesc ca bază.
       Hero-ul are de la început înălțimea maximă, iar bara doar acoperă marginea de jos (titlul și norișorul sunt deja ridicate cu lvh−svh). Nu e
       legată de bară: nu se mai schimbă la derulare. În browsere in-app, unde lvh se mișcă live, sonda e citită tot o dată și apoi înghețată. */
    const lvhProbe = (): number => {
      const p = document.createElement('div');
      p.style.cssText = 'position:fixed;left:0;top:0;width:0;height:100lvh;visibility:hidden;pointer-events:none';
      document.body.appendChild(p);
      const h = p.offsetHeight;
      document.body.removeChild(p);
      return h;
    };
    let lastWidth = window.innerWidth;
    let maxH = touch ? Math.max(window.innerHeight, lvhProbe()) : window.innerHeight;
    const apply = () => {
      const vh = (touch ? maxH : window.innerHeight) * 0.01;
      const root = document.documentElement;
      root.style.setProperty('--app-vh', `${vh}px`);
      /* 2026-12-03 (homepage „același aspect ca pe laptop pe orice ecran”): formularul „Hai să vorbim” e desenat la referința 1440 × 774 și
         scalat cu `zoom: var(--home-k)` (HomeContactForm.css). În interiorul lui --app-vh e fixat la 7.74 px, deci înălțimea reală a ecranului
         rămâne în --app-vh-real. k = min(lățime / 1440, înălțime / 774), aceeași regulă ca `--px` din secțiunile de deasupra. */
      root.style.setProperty('--app-vh-real', `${vh}px`);
      root.style.setProperty('--home-k', String(Math.min(root.clientWidth / 1440, (vh * 100) / 774)));
      /* meniul hamburger pe ecrane de calculator/tabletă (700–992 px): aceleași rapoarte ca pe telefonul de referință 390 × 844 (Navbar.css) */
      root.style.setProperty('--menu-k', String(Math.min(root.clientWidth / 390, (vh * 100) / 844)));
    };
    apply();
    const onResize = () => {
      if (window.innerWidth !== lastWidth) {
        lastWidth = window.innerWidth;
        maxH = touch ? Math.max(window.innerHeight, lvhProbe()) : window.innerHeight;
        apply();
        /* 2026-12-18 (Vlad, în browserul din Instagram: „când bara se dă în jos poza se mărește ciudat; trebuie să-și păstreze dimensiunea de la
           început și când dispare”): pe telefon înălțimea NU mai crește când se strânge bara (înainte creștea o dată, la cel mai înalt innerHeight
           văzut). Rămâne valoarea de la încărcare (max dintre innerHeight și sonda lvh) până la rotire. */
      } else if (!touch) {
        apply();
      }
    };
    const onOrient = () => {
      lastWidth = window.innerWidth;
      maxH = touch ? Math.max(window.innerHeight, lvhProbe()) : window.innerHeight;
      apply();
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onOrient);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onOrient);
    };
  }, []);

  const initAnimations = useCallback(() => {
    cleanupRef.current?.();
    cleanupRef.current = initScrollAnimations() ?? null;
  }, []);

  useEffect(() => {
    initAnimations();
    return () => cleanupRef.current?.();
  }, [initAnimations]);

  /* Manifestul de date al rutelor (vite-react-ssg, ~1.5KB). La PRIMA navigare din
     sesiune, routerul îl descarcă și abia apoi afișează pagina nouă (vezi
     transformStaticLoaderRoute în node_modules/vite-react-ssg/dist/index.mjs):
     pe telefon cu 4G = 0.2-0.3s în care tap-ul pare ignorat (măsurat 2026-10-14,
     trace listă → proiect). Îl aducem pe timp liber și îl punem exact în globala
     pe care o citește routerul, deci primul click nu mai așteaptă rețeaua. */
  useEffect(() => {
    const w = window as Window & {
      __VITE_REACT_SSG_HASH__?: string;
      __VITE_REACT_SSG_STATIC_LOADER_DATA__?: unknown;
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const hash = w.__VITE_REACT_SSG_HASH__;
    if (!hash || w.__VITE_REACT_SSG_STATIC_LOADER_DATA__) return;
    const run = () => {
      fetch(`/static-loader-data-manifest-${hash}.json`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => { if (data && !w.__VITE_REACT_SSG_STATIC_LOADER_DATA__) w.__VITE_REACT_SSG_STATIC_LOADER_DATA__ = data; })
        .catch(() => { /* la eșec, routerul îl cere singur la navigare, ca înainte */ });
    };
    let idleId: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      if (w.requestIdleCallback) idleId = w.requestIdleCallback(run, { timeout: 4000 });
      else timer = setTimeout(run, 1500);
    };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
    return () => {
      window.removeEventListener('load', schedule);
      if (idleId !== undefined) w.cancelIdleCallback?.(idleId);
      if (timer !== undefined) clearTimeout(timer);
    };
  }, []);

  /* Prefetch-ul paginilor.
     Înainte: după 2s, pe ORICE pagină și pe ORICE dispozitiv, se descărcau
     toate cele 6 pagini (~119KB gzip JS+CSS, aproape cât pagina însăși) — pe
     telefon, risipă de date și de timp pe firul principal (Lighthouse: „Reduce
     unused JavaScript”).
     Acum:
     · desktop pe conexiune bună: neschimbat (aceeași prefetch la 2s, navigare
       instantanee);
     · mobil, conexiune lentă sau „economisire date": NIMIC preventiv; pagina
       se încarcă la INTENȚIE, când degetul/cursorul atinge un link către ea
       (`touchstart`/`pointerover` apar cu 100-300ms înaintea click-ului).
     Mapa e după calea fără prefixul de limbă (/ru, /en). `import()` e cache-uit
     de bundler, deci o pagină cerută o dată nu se mai descarcă a doua oară. */
  useEffect(() => {
    const pages: Record<string, Array<() => Promise<unknown>>> = {
      '/servicii': [() => import('./pages/Servicii')],
      '/contact': [() => import('./pages/Contact')],
      '/portofoliu': [() => import('./pages/Portofoliu'), () => import('./pages/ProjectDetails')],
      '/blog': [() => import('./pages/Blog')],
    };
    const conn = (navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }).connection;
    const constrained =
      window.innerWidth < 768 ||
      !!conn?.saveData ||
      ['slow-2g', '2g', '3g'].includes(conn?.effectiveType ?? '');

    if (!constrained) {
      /* Desktop: prefetch-ul pornește pe TIMP LIBER, după `load`, nu la un timer
         fix de 2s. Înainte, la 2s, cele 6 pagini (~119KB) se compilau exact cât
         homepage-ul încă își desena animațiile (PSI desktop: TBT 0 → 130ms).
         `requestIdleCallback` așteaptă un moment fără muncă pe firul principal;
         `timeout: 6000` garantează că se întâmplă oricum. Vizitatorul nu vede
         diferența: un click pe meniu vine, în practică, după mai mult de 5s. */
      const run = () => Object.values(pages).forEach(list => list.forEach(load => load()));
      const ric = (window as Window & {
        requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      });
      let idleId: number | undefined;
      let fallbackId: ReturnType<typeof setTimeout> | undefined;
      const schedule = () => {
        if (ric.requestIdleCallback) idleId = ric.requestIdleCallback(run, { timeout: 6000 });
        else fallbackId = setTimeout(run, 2000);
      };
      if (document.readyState === 'complete') schedule();
      else window.addEventListener('load', schedule, { once: true });
      return () => {
        window.removeEventListener('load', schedule);
        if (idleId !== undefined) ric.cancelIdleCallback?.(idleId);
        if (fallbackId !== undefined) clearTimeout(fallbackId);
      };
    }

    const warm = (e: Event) => {
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || a.origin !== window.location.origin) return;
      const path = a.pathname.replace(/^\/(ru|en)(?=\/|$)/, '').replace(/\/$/, '') || '/';
      const key = path.startsWith('/portofoliu') ? '/portofoliu' : path;
      pages[key]?.forEach(load => load());
    };
    document.addEventListener('touchstart', warm, { passive: true, capture: true });
    document.addEventListener('pointerover', warm, { passive: true, capture: true });
    return () => {
      document.removeEventListener('touchstart', warm, true);
      document.removeEventListener('pointerover', warm, true);
    };
  }, []);

  // Landing dedicat cursului: fără Navbar/Footer/widget de mesagerie —
  // pagină cu un singur scop (WhatsApp), fără ieșiri spre restul site-ului.
  const isCursLanding = pathname === '/curs';
  const isChromeless = isCursLanding;

  /* `html` are fundal crem FIX, global (`background-color: var(--noma-page-bg)`,
     index.css) — pe paginile ÎNCHISE la culoare (/curs), acel
     crem se vede prin spatele conținutului la marginile paginii: bara de
     status a telefonului (safe-area de sus, unde nu ajunge nimic din
     conținut) și la overscroll/bounce jos („bej în spatele paginii" —
     raportat pe /curs). Fix: clasă pe `<html>`, NU stil inline (un
     `style=` direct pe html „bate" orice regulă CSS și nu apare la grep —
     exact capcana documentată când site-ul întreg forța cafeniu prin 3
     mecanisme separate, vezi memoria de proiect). Clasa se pune/scoate
     aici, o singură sursă de adevăr, curățată la schimbarea rutei. */
  /* Barele browserului cafenii pe toate paginile: clasa `noma-brown-bars` (și în index.html, deci în HTML-ul pregenerat);
     theme-color e pentru Chrome pe Android și iOS mai vechi (iOS 26 îl ignoră). */
  useBarTheme(true, '#1c1410');
  useEffect(() => {   // useEffect, nu useLayoutEffect: pe server (SSG) useLayoutEffect dă avertisment
    document.documentElement.classList.add('noma-brown-bars');
  }, [pathname]);

  useEffect(() => {
    document.documentElement.classList.toggle('noma-dark-route', isCursLanding);
    return () => {
      document.documentElement.classList.remove('noma-dark-route');
    };
  }, [isCursLanding]);

  return (
    <>
      <SiteMeta />
            <ScrollToTop onRouteChange={initAnimations} lenisRef={lenisRef} />
      <AnimatePresence mode="wait">
        <div className="app">
          {!isChromeless && <Navbar />}
          {/* fâșiile fixe din care Safari ia culoarea barelor (index.css, .bar-edge-first); /curs: fără, cerut de Vlad */}
          {!isCursLanding && <BarEdges />}
          <main key={pathname}>
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </main>
          {/* pe homepage footerul e în Home.tsx: urcă peste ultima secțiune, deci trebuie să fie în
              același părinte cu ea (RiseLayer.tsx) */}
          {!isChromeless && !/^\/(ru|en)?\/?$/.test(pathname) && <Footer />}
        </div>
      </AnimatePresence>
      {/* 2026-12-18, Vlad: pe Prețuri butonul „Vezi prețurile și serviciile” nu are rost, suntem deja acolo */}
      {!isChromeless && stripLangPrefix(pathname).replace(/\/$/, '') !== '/servicii' && <FloatCta />}
      {!isChromeless && <MessengerWidget />}
      <CookieConsent />
    </>
  );
}

/* Providerele care au nevoie de context de router (LanguageProvider derivă
   limba din useLocation) stau AICI, în elementul rutei rădăcină — adică deja
   în interiorul routerului furnizat de vite-react-ssg. HelmetProvider NU mai
   apare: îl pune generatorul, vezi nota 1 de sus. */
/* LazyMotion (2026-10-11): toate componentele animate folosesc `m` (importat
   `as motion`, deci JSX-ul a rămas `<motion.div>`), iar motorul de animații
   vine ca bucată separată, după pachetul principal. Înainte: ~127KB necomprimat
   de framer-motion în pachetul principal, parsat înainte de hidratare. */
const loadMotionFeatures = () => import('./utils/motionFeatures').then((mod) => mod.default);

function Layout() {
  return (
    <LazyMotion features={loadMotionFeatures}>
      <PortfolioProvider>
        <LanguageProvider>
          <AppShell />
        </LanguageProvider>
      </PortfolioProvider>
    </LazyMotion>
  );
}

/* Fâșia fixă de la marginea de jos din care Safari 26 ia culoarea barei lui (2026-12-07: permanentă; sus culoarea vine din navbarul plin; blocul de sub conținut, care
   prelua bara de jos după prima derulare, a fost scos fiindcă se vedea prin pagină la derulare rapidă). */
function BarEdges() {
  return <div className="bar-edge-first" aria-hidden="true" />;
}

/* Paginile publice, indexabile — aceleași componente pentru toate cele 3
   limbi (limba se ia din URL, în LanguageContext). UN singur loc de adăugat
   o pagină nouă; căile sunt RELATIVE, fiindcă sunt copii ai rutei '/'.
   Lista rutelor efectiv PREGENERATE nu se decide aici, ci în vite.config.ts
   (`ssgOptions.includedRoutes`), ca să rămână o singură sursă de adevăr,
   aliniată cu public/sitemap.xml. */
function indexablePages(): RouteRecord[] {
  return [
    { index: true, lazy: page(importHome), entry: 'src/pages/Home.tsx' },
    { path: 'portofoliu', lazy: page(() => import('./pages/Portofoliu')), entry: 'src/pages/Portofoliu.tsx' },
    /* design comercial: pagina lui, separată de cea rezidențială (cerut 2026-11-16); înaintea lui `:slug`, care altfel l-ar lua drept proiect */
    { path: 'portofoliu/comercial', lazy: page(() => import('./pages/Portofoliu')), entry: 'src/pages/Portofoliu.tsx' },
    { path: 'portofoliu/:slug', lazy: page(() => import('./pages/ProjectDetails')), entry: 'src/pages/ProjectDetails.tsx' },
    { path: 'servicii', lazy: page(() => import('./pages/Servicii')), entry: 'src/pages/Servicii.tsx' },
    { path: 'renovare', lazy: page(() => import('./pages/Renovare')), entry: 'src/pages/Renovare.tsx' },
    { path: 'despre', lazy: page(() => import('./pages/Despre')), entry: 'src/pages/Despre.tsx' },
    { path: 'blog', lazy: page(() => import('./pages/Blog')), entry: 'src/pages/Blog.tsx' },
    { path: 'blog/:slug', lazy: page(() => import('./pages/BlogPost')), entry: 'src/pages/BlogPost.tsx' },
    { path: 'contact', lazy: page(() => import('./pages/Contact')), entry: 'src/pages/Contact.tsx' },
    { path: 'privacy', lazy: page(() => import('./pages/Privacy')), entry: 'src/pages/Privacy.tsx' },
    { path: 'intrebari-frecvente', lazy: page(() => import('./pages/Faq')), entry: 'src/pages/Faq.tsx' },
    { path: 'dictionar', lazy: page(() => import('./pages/Dictionar')), entry: 'src/pages/Dictionar.tsx' },
    { path: 'cookies', lazy: page(() => import('./pages/Cookies')), entry: 'src/pages/Cookies.tsx' },
    { path: 'terms', lazy: page(() => import('./pages/Terms')), entry: 'src/pages/Terms.tsx' },
  ];
}

export const routes: RouteRecord[] = [
  {
    path: '/',
    element: <Layout />,
    entry: 'src/App.tsx',
    children: [
      // română, la rădăcină (canonică — nu se atinge, ca să nu pierdem
      // indexarea deja făcută de Google)
      ...indexablePages(),
      // /ru și /en: rută-părinte fără element ⇒ React Router randează
      // implicit <Outlet/>, deci copiii intră tot în Layout-ul de sus.
      { path: 'ru', children: indexablePages() },
      { path: 'en', children: indexablePages() },

      /* Landing dedicat Instagram — NU se dublează pe limbi (noindex, o
         singură adresă, cerut explicit). SE pregenerează (fără sitemap) —
         altfel Vercel servea HTML-ul homepage-ului la prima intrare; vezi
         vite.config.ts. */
      { path: 'curs', lazy: page(() => import('./pages/CursLanding')), entry: 'src/pages/CursLanding.tsx' },

      /* Admin-ul a fost scos din site-ul public (2026-11-17): arhivă în ~/tools/arhiva-noma/admin-2026-11-17, plan de refacere separat în README-ul de acolo. */

      /* Orice altă adresă: pagină 404 reală a site-ului (noindex), nu eroarea
         implicită a router-ului. Rută-splat, DEASUPRA nu are ce să prindă din
         cele de mai sus (react-router alege cea mai specifică). */
      { path: '*', lazy: page(() => import('./pages/NotFound')), entry: 'src/pages/NotFound.tsx' },
    ],
  },
];

export default routes;
