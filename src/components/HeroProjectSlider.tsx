import { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage, withLang } from '../i18n/LanguageContext';
import { Project } from '../data/projects';
import { getHeroCoverImage, projectPath } from '../utils/projectCover';
import { buildSrcSet, smallestSrc, heroSources, HERO_SIZES } from '../utils/images';
import HeroPicture from './HeroPicture';
import HeroCursor from './HeroCursor';
import { announceHeroSlide, colorUnder, dominantHue, hslToRgb, inkFor, luminance, mediaReady, HERO_SLIDE_EVENT, type RGB } from '../utils/heroTone';
import { IconChevronLeft, IconChevronRight } from './PremiumIcons';
import s from './HeroProjectSlider.module.css';

interface HeroProjectSliderProps {
  projects: Project[];
  duration?: number;
  autoplay?: boolean;
}

const HeroProjectSlider = ({ 
  projects, 
  duration = 5000,
  autoplay = true 
}: HeroProjectSliderProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  /* 2026-11-04, licărit raportat în navbar: `setPrevIndex(currentIndex)` din `tick` citea o valoare
     veche (închidere), deci de la a doua trecere slide-ul care tocmai se vedea dispărea pe loc, iar
     cel nou pornea de la 1% peste fondul crem: tot ecranul albea ~0,4 s, cu literele albe din bară.
     Aici slide-ul anterior se ia din schimbarea reală, pe orice drum (cronometru, rezervă, săgeți). */
  const [seenIndex, setSeenIndex] = useState(0);
  if (currentIndex !== seenIndex) {
    setSeenIndex(currentIndex);
    setPrevIndex(seenIndex);
  }
  /* Prima poză e în HTML-ul pregenerat, deja ca slide activ (2026-10-24):
     înainte serverul trimitea un schelet, iar poza apărea abia după JS +
     descărcare (PSI mobil: „întârziere la redare” ~1.7s pe elementul LCP).
     Acum browserul o desenează cum sosește, iar JS-ul preia același element. */
  const firstCover = projects.length ? getHeroCoverImage(projects[0], 0) : null;
  const [isReady, setIsReady] = useState(() => firstCover !== null);
  const [loadedImages, setLoadedImages] = useState<Set<string>>(
    () => new Set(firstCover ? [firstCover] : []),
  );
  /* stare de „apăsare" pt. săgeți, controlată din JS (Pointer Events), nu
     din CSS `:active` — pe mobil, `:active` rămânea „agățat" după tap
     (bug WebKit cunoscut: click-ul care schimbă slide-ul interferează cu
     ștergerea stării active). Cu JS explicit, efectul pornește la
     pointerdown și se oprește garantat la pointerup/leave/cancel. */
  const [pressedArrow, setPressedArrow] = useState<'left' | 'right' | null>(null);
  
  const { t, language } = useLanguage();

  // Refs for animation & timer state (zero re-renders)
  const progressBarRef = useRef<HTMLDivElement>(null);
  const startTimeRef = useRef<number>(0);
  const rafIdRef = useRef<number>(0);
  const pausedRef = useRef<boolean>(false);
  const savedProgressRef = useRef<number>(0);
  const isFocusedRef = useRef<boolean>(false);
  const touchStartX = useRef<number>(0);
  const touchStartY = useRef<number>(0);
  const touchStartTime = useRef<number>(0);

  const slides = useMemo(() => projects, [projects]);

  // Aceleași poze „de cover" ca pe cardurile din Portofoliu
  const slideCovers = useMemo(
    () => slides.map((project, i) => getHeroCoverImage(project, i)),
    [slides]
  );

  /* Preîncărcare în DOUĂ etape, cu variante responsive.
     Înainte: TOATE slide-urile porneau deodată, fiecare cu ORIGINALUL (până
     la 1920px / ~480KB) — pe telefon prima poză concura pentru bandă cu încă
     șase, deci apărea vizibil târziu. Acum: `srcset`+`sizes` și pe obiectul
     `Image` (browserul alege exact varianta pe care o va cere și `<img>`-ul
     din DOM, deci descărcarea se refolosește, nu se dublează), prima poză
     singură și prioritară, restul abia după ce prima e gata. */
  const preload = useCallback((i: number, priority: 'high' | 'low') => {
    const src = slideCovers[i];
    if (!src) return;
    /* AVIF (2026-10-27): <img>-ul din DOM e acum într-un <picture> cu AVIF întâi,
       deci și preîncărcarea trece printr-un <picture> (detașat, nu intră în
       pagină): același <source> + același srcset/sizes ⇒ aceeași variantă
       aleasă, deci o singură descărcare. `new Image()` singur ar fi cerut
       WebP, adică DOUĂ descărcări pe același slide. */
    /* 2026-10-30: coperțile cu variante „-hero” trec prin EXACT aceleași
       <source> ca <HeroPicture> (tăietura de portret, AVIF, sizes după înălțime). */
    const hero = heroSources(src);
    const pic = document.createElement('picture');
    for (const h of hero ? hero.sources : [{ media: undefined, type: 'image/avif', srcSet: buildSrcSet(src, false, 'avif'), sizes: HERO_SIZES }]) {
      const source = document.createElement('source');
      if (h.media) source.media = h.media;
      source.type = h.type;
      source.sizes = h.sizes;
      source.srcset = h.srcSet;
      pic.appendChild(source);
    }
    const img = new Image();
    pic.appendChild(img);
    (img as unknown as { fetchPriority: string }).fetchPriority = priority;
    img.sizes = hero ? hero.img.sizes : HERO_SIZES;
    img.srcset = hero ? hero.img.srcSet : buildSrcSet(src);
    img.onload = () => {
      setLoadedImages(prev => {
        if (prev.has(src)) return prev;
        const next = new Set(prev);
        next.add(src);
        return next;
      });
      if (i === 0) setIsReady(true);
    };
    img.src = hero ? hero.img.src : smallestSrc(src);
  }, [slideCovers]);

  useEffect(() => {
    preload(0, 'high');
  }, [preload]);

  /* 2026-10-30: doar slide-ul curent și vecinii lui (următorul + cel dinainte,
     pentru săgeata/swipe înapoi), nu toate 7 deodată: pe telefon pozele de
     ecran întreg ajungeau la ~800KB descărcați din prima. La fiecare schimbare
     de slide se cer vecinii noi, cu ~4s înainte să fie nevoie de ei. */
  const requestedRef = useRef(new Set<number>([0]));
  useEffect(() => {
    if (!isReady) return;
    const n = slideCovers.length;
    const t = setTimeout(() => {
      for (const i of [currentIndex, (currentIndex + 1) % n, (currentIndex - 1 + n) % n]) {
        if (requestedRef.current.has(i)) continue;
        requestedRef.current.add(i);
        preload(i, i === currentIndex ? 'high' : 'low');
      }
    }, 300);
    return () => clearTimeout(t);
  }, [isReady, currentIndex, slideCovers, preload]);

  // Intersection Observer to stop the RAF loop when slider is out of view
  const [isVisible, setIsVisible] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([entry]) => {
      setIsVisible(entry.isIntersecting);
    }, { threshold: 0.05 });
    if (containerRef.current) obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, []);

  /* Anunță navbarului poza activă (după ce s-a încărcat), ca să-și aleagă culoarea
     linkurilor după cât de deschisă e poza sub fiecare (utils/heroTone.ts). */
  useEffect(() => {
    const img = containerRef.current?.querySelector<HTMLImageElement>(`.${s.slideActive} img`);
    if (!img) return;
    if (img.complete && img.naturalWidth) { announceHeroSlide(img); return; }
    const onLoad = () => announceHeroSlide(img);
    img.addEventListener('load', onLoad, { once: true });
    return () => img.removeEventListener('load', onLoad);
  }, [currentIndex, loadedImages]);

  /* Titlul proiectului în stilul navbarului (2026-10-31, cerut): amestec „difference” cu
     poza (CSS: .caption), în culoarea proiectului (mai jos). Citit sub
     titlul slide-ului activ la ~0.7s după slide nou (titlul intră la 0.6s) și o dată pe
     secundă (zoom-ul lent). `shade` = voalul din .overlay (CSS), pe care citirea pixelilor
     nu-l vede: 30% negru spre stânga (până la 60% din lățime) și până la 60% spre jos
     (de la 40% din înălțime). */
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const shade = (rgb: RGB, r: DOMRect): RGB => {
      const box = root.getBoundingClientRect();
      const x = (r.left + r.width / 2 - box.left) / box.width;
      const y = (r.top + r.height / 2 - box.top) / box.height;
      const a1 = Math.max(0, 0.3 * (1 - x / 0.6));
      const a2 = y <= 0.4 ? 0 : 0.6 * Math.min(1, (y - 0.4) / 0.6);
      const k = (1 - a1) * (1 - a2);
      return [rgb[0] * k, rgb[1] * k, rgb[2] * k];
    };
    /* 2026-10-31: culoarea titlului = nuanța dominantă a proiectului, în varianta stinsă
       NOMA (saturație .26–.34, ca verdele #62603c): deschisă (L .72) pe fond închis,
       închisă (L .30) pe fond deschis. Poză fără culoare ⇒ nuanța kaki-ului (57°). */
    /* 2026-11-10, cerut („titlurile să se coloreze deodată, nu pe parcurs”): culoarea se calculează O SINGURĂ DATĂ pe slide, înainte să
       se vadă titlul (legenda apare după 600ms), și nu se mai schimbă. Înainte: calcul la ~0.7s după slide + o dată pe secundă, plus
       `transition: color .6s` ⇒ titlul intra cu culoarea implicită (albă, amestecată ciudat) și apoi se recolora pe parcurs.
       `data-tone` pe legendă: CSS-ul ține legenda ascunsă până există culoarea. Întoarce false dacă poza nu e încă citibilă. */
    const run = (): boolean => {
      const slide = root.querySelector<HTMLElement>(`.${s.slideActive}`);
      const title = slide?.querySelector<HTMLElement>(`.${s.title}`);
      const caption = title?.closest<HTMLElement>(`.${s.caption}`);
      const img = slide?.querySelector<HTMLImageElement>('img');
      if (!title || !caption || !img) return false;
      if (caption.dataset.tone) return true;
      if (!img.complete || !img.naturalWidth) return false;
      if (!mediaReady(img)) return false; // 2026-12-18: poza se micșorează în fundal (heroTone.ts); titlul primește culoarea abia după, tot dintr-odată
      const r = title.getBoundingClientRect();
      if (!r.width) return false;
      /* fundalul de sub titlu se citește pe o grilă 5×2 (nu într-un singur punct) și se face media: titlul e lat (~280px) și poza
         variază pe lățimea lui; dintr-un singur punct culoarea ieșea bună într-un loc și ilizibilă în altul (Casa Orizont, Hyth,
         Apartament Travertin, 2026-11-10). */
      const cells: RGB[] = [];
      for (let gx = 0; gx < 5; gx++) {
        for (let gy = 0; gy < 2; gy++) {
          const sub = new DOMRect(r.left + (r.width * gx) / 5, r.top + (r.height * gy) / 2, r.width / 5, r.height / 2);
          cells.push(shade(colorUnder(sub, caption), sub));
        }
      }
      const bg = [0, 1, 2].map((k) => cells.reduce((a, c) => a + c[k], 0) / cells.length) as RGB;
      const dom = dominantHue(img);
      const hue = dom ? dom.h : 57;
      // culoare distinctă (ex. verde) puțin mai prezentă; nuanțele calde mai stinse
      const sat = dom?.accent ? 0.34 : 0.26;
      /* Prin amestec, varianta deschisă cere ink = fond + culoare; peste 255 pe un canal se
         taie și culoarea iese spălată spre gri (măsurat 10-31 pe Vila Serenity / Casa
         Orizont). Coborâm luminozitatea până încape (minim .56); dacă tot nu încape, fondul
         e destul de deschis pentru varianta închisă (ink = fond − culoare). */
      let want: RGB | null = null;
      if (luminance(bg) <= 0.45) {
        for (let l = 0.72; l >= 0.56; l -= 0.02) {
          const c = hslToRgb(hue, sat, l);
          if (c.every((v, i) => bg[i] + v <= 255)) { want = c; break; }
        }
      }
      if (!want) want = hslToRgb(hue, sat, 0.3);
      title.style.setProperty('--tone-ink', inkFor(bg, want));
      /* Verificare de lizibilitate: cu amestecul „difference”, pe fiecare celulă iese |ink − fond|. Dacă în vreo zonă contrastul
         scade sub 4.5:1 (prag ales după planșa 11-10), titlul NU se amestecă pe slide-ul acela: culoare plină, crem sau închisă, aleasă după
         contrastul real pe grilă. Amestecul rămâne pe toate slide-urile unde se citește bine. */
      const lin = (v: number) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
      const lum = (c: RGB) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
      const ratio = (a: RGB, b: RGB) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
      const ink = bg.map((b, i) => (b >= want[i] ? b - want[i] : b + want[i])) as RGB;
      const minBlend = Math.min(...cells.map((c) => ratio(ink.map((v, i) => Math.abs(v - c[i])) as RGB, c)));
      const cream = hslToRgb(hue, sat, 0.88) as RGB;
      const dark = hslToRgb(hue, sat, 0.2) as RGB;
      const minCream = Math.min(...cells.map((c) => ratio(cream, c)));
      const minDark = Math.min(...cells.map((c) => ratio(dark, c)));
      if (minBlend >= 4.5) {
        caption.removeAttribute('data-blend');
      } else {
        const plain = minCream >= minDark ? cream : dark;
        title.style.setProperty('--tone-plain', `rgb(${plain.map(Math.round).join(', ')})`);
        caption.dataset.blend = minCream >= minDark ? 'plain-light' : 'plain-dark';
      }
      title.dataset.contrast = `${minBlend.toFixed(1)}/${minCream.toFixed(1)}/${minDark.toFixed(1)}`;
      title.dataset.hue = String(Math.round(hue)) + (dom?.accent ? ' accent' : '');
      caption.dataset.tone = '1';
      return true;
    };
    /* Încearcă imediat (înainte de pictare), apoi la fiecare cadru până poza e citibilă; după ~1.2s afișează legenda oricum,
       cu culoarea de rezervă (poză care nu se poate citi). Pornește la fiecare slide nou (MutationObserver pe scenă). */
    let raf = 0;
    const ensure = () => {
      cancelAnimationFrame(raf);
      let tries = 0;
      const step = () => {
        if (run()) return;
        if (++tries > 72) {
          root.querySelector<HTMLElement>(`.${s.slideActive} .${s.caption}`)?.setAttribute('data-tone', '1');
          return;
        }
        raf = requestAnimationFrame(step);
      };
      step();
    };
    root.setAttribute('data-tone-js', '1'); // fără JS legenda rămâne vizibilă ca până acum (CSS: [data-tone-js] .caption:not([data-tone]))
    const stage = root.querySelector(`.${s.stage}`);
    const mo = stage ? new MutationObserver(ensure) : null;
    if (stage && mo) mo.observe(stage, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    window.addEventListener(HERO_SLIDE_EVENT, ensure);
    ensure();
    return () => {
      cancelAnimationFrame(raf);
      mo?.disconnect();
      window.removeEventListener(HERO_SLIDE_EVENT, ensure);
    };
  }, []);

  /* Pe homepage sliderul e sticky și secțiunea următoare urcă peste el
     (Home.css, .home-hero-scroll). Ca pe artocea.com: poza stă pe loc, iar
     titlul și săgețile se sting între 20% și 65% dintr-un ecran derulat
     (smoothstep). Acoperit complet ⇒ cronometrul stă (IntersectionObserver
     îl vede „pe ecran" sub secțiune și ar schimba slide-uri degeaba). */
  const coveredRef = useRef(false);
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !el.parentElement?.classList.contains('home-hero-scroll')) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const h = el.offsetHeight;
      const y = window.scrollY;
      /* 2026-12-15: titlul și săgețile nu se mai sting la derulare (--hps-fade): sliderul nu mai stă lipit, pleacă odată cu pagina */
      /* secțiunea de sub slider are margine cât fade-ul (Home.css): acoperit abia când ajunge ea sus, nu la o înălțime de slider */
      const next = el.nextElementSibling;
      const covered = next ? next.getBoundingClientRect().top <= 0 : y >= h;
      if (covered !== coveredRef.current) {
        coveredRef.current = covered;
        el.style.visibility = covered ? 'hidden' : '';
        if (!covered) startTimeRef.current = Date.now();
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Check constraints — prioritized user "wow" experience over strict data-saving
  const checkConstraints = useCallback(() => {
    // If user specifically requested reduced motion in system settings, we honor it
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return autoplay; 
  }, [autoplay]);

  const advanceSlide = useCallback(() => {
    setCurrentIndex(prev => (prev + 1) % slides.length);
  }, [slides.length]);

  const resetTimer = useCallback((newStartTime = Date.now()) => {
    startTimeRef.current = newStartTime;
    savedProgressRef.current = 0;
    if (progressBarRef.current) {
      /* `transform`, NU `width` — vezi nota din .module.css (.progressFill):
         width = layout per cadru pe firul principal, exact unde rulează
         Lenis; translateX = compus pe GPU, gratuit. */
      progressBarRef.current.style.transform = 'translateX(-100%)';
    }
  }, []);

  const tick = useCallback(() => {
    if (pausedRef.current || !isVisible || coveredRef.current) {
      rafIdRef.current = requestAnimationFrame(tick);
      return;
    }

    const now = Date.now();
    const elapsed = now - startTimeRef.current;
    const progress = Math.min(elapsed / duration, 1);

    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `translateX(${(progress - 1) * 100}%)`;
    }

    if (progress >= 1) {
      advanceSlide();
      resetTimer(now);
    }

    rafIdRef.current = requestAnimationFrame(tick);
  }, [duration, advanceSlide, resetTimer]);

  // RESET TIMER with Date.now()
  useEffect(() => {
    const start = () => {
      startTimeRef.current = Date.now();
      rafIdRef.current = requestAnimationFrame(tick);
    };

    // SAFETY FALLBACK for real mobile hardware (Low Power Mode/Throttling)
    // If requestAnimationFrame is paused by the system, this interval ensures slides still change
    const safetyInterval = setInterval(() => {
      /* startTimeRef = 0 ⇒ cronometrul n-a pornit încă (slider-ul nu e gata);
         fără garda asta, `Date.now() - 0` părea „expirat” și sărea slide-ul. */
      if (pausedRef.current || coveredRef.current || !startTimeRef.current) return;
      const now = Date.now();
      const elapsed = now - startTimeRef.current;
      if (elapsed >= duration + 100) { // +100ms grace period
        advanceSlide();
        resetTimer(now);
      }
    }, 200);

    if (isReady && autoplay) start();

    return () => {
      cancelAnimationFrame(rafIdRef.current);
      clearInterval(safetyInterval);
    };
  }, [isReady, autoplay, tick, advanceSlide, resetTimer, duration]);

  const pause = useCallback(() => {
    if (!window.matchMedia('(hover: hover)').matches) return;
    if (pausedRef.current) return;
    pausedRef.current = true;
    savedProgressRef.current = (Date.now() - startTimeRef.current) / duration;
  }, [duration]);

  const resume = useCallback(() => {
    if (!pausedRef.current) return;
    pausedRef.current = false;
    startTimeRef.current = Date.now() - (savedProgressRef.current * duration);
  }, [duration]);

  // Handle Tab visibility & automatic resume on mobile scroll-away
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) pause();
      else resume();
    };
    
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [pause, resume]);

  const next = useCallback(() => {
    advanceSlide();
    resetTimer();
  }, [advanceSlide, resetTimer]);

  const prev = useCallback(() => {
    setCurrentIndex(p => (p - 1 + slides.length) % slides.length);
    resetTimer();
  }, [slides.length, resetTimer]);

  // Main Loop Lifecycle
  useEffect(() => {
    if (!isReady || !checkConstraints()) return;
    /* Date.now(), ca restul cronometrului (tick, resetTimer, intervalul de
       siguranță). Înainte era performance.now() (~1000), iar tick scădea din
       Date.now() (~1.7e12) ⇒ primul cadru considera slide-ul expirat și trecea
       imediat la al doilea: slide-ul 1 nu stătea niciodată cele 4s. */
    startTimeRef.current = Date.now();
    rafIdRef.current = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(rafIdRef.current); };
  }, [isReady, tick, checkConstraints]);

  // Visibility & Focus
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) pause();
      else resume();
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isFocusedRef.current) return;
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [pause, resume, next, prev]);

  // Touch Handlers — velocity-based swipe for smoother mobile feel
  useEffect(() => {
    const container = document.getElementById('hps-container');
    if (!container) return;

    const handleTouchStart = (e: TouchEvent) => {
      touchStartX.current = e.touches[0].clientX;
      touchStartY.current = e.touches[0].clientY;
      touchStartTime.current = Date.now();
      pause();
    };

    const handleTouchEnd = (e: TouchEvent) => {
      const touchEndX = e.changedTouches[0].clientX;
      const touchEndY = e.changedTouches[0].clientY;
      const dx = touchEndX - touchStartX.current;
      const dy = touchEndY - touchStartY.current;
      const dt = Date.now() - touchStartTime.current;
      const velocity = Math.abs(dx) / Math.max(dt, 1);

      // Velocity-based: fast swipes need less distance
      const threshold = velocity > 0.5 ? 25 : 50;

      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > threshold) {
        if (dx < 0) next();
        else prev();
      }
      
      setTimeout(resume, 250);
    };

    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchend', handleTouchEnd);
    };
  }, [pause, resume, next, prev]);

  if (!isReady) {
    return (
      <div className={s.root}>
        <div className={s.skeleton}>
          <div className={s.shimmer} />
        </div>
        {/* Prima poză, INVIZIBILĂ, direct în HTML-ul pregenerat: browserul o
            cere imediat ce citește pagina (prioritate mare), nu abia după JS,
            când `preload(0)` creează `new Image()`. Aceleași src/srcset/sizes
            ca acolo ⇒ aceeași variantă aleasă, deci `new Image()` o găsește
            deja în cache (o singură descărcare). Scheletul și apariția
            slider-ului rămân exact cum erau, doar mai devreme. NU
            `<link rel=preload imagesrcset>`: pe mobil cerea 2 variante (§92). */}
        {slideCovers[0] && (
          <HeroPicture
            src={slideCovers[0]}
            fallbackSizes={HERO_SIZES}
            alt=""
            aria-hidden="true"
            className={s.lcpWarm}
            {...({ fetchpriority: 'high' } as any)}
          />
        )}
      </div>
    );
  }

  return (
    <section 
      id="hps-container"
      ref={containerRef}
      className={s.root}
      role="region" 
      aria-label={t.hero.sliderAria}
      /* FĂRĂ pauză la hover (2026-10-30, cerut de Vlad): sliderul pe tot ecranul își vede
         mereu de drum, mouse-ul pe poză nu-l mai oprește. `pause`/`resume` rămân pentru
         tab ascuns / ieșire din ecran (efectul de vizibilitate de mai jos). */
      onFocus={() => { isFocusedRef.current = true; }}
      onBlur={() => { isFocusedRef.current = false; }}
      tabIndex={0}
    >
      <div className={s.mask}>
        <div className={s.stage} aria-live="polite" aria-atomic="true">
          {slides.map((slide, i) => {
            const isActive = i === currentIndex;
            const isPrev = i === prevIndex;
            
            // Only render current and previous to save mobile memory
            if (!isActive && !isPrev) return null;

            const coverSrc = slideCovers[i];
            const isLoaded = loadedImages.has(coverSrc);
            
            return (
              <div 
                key={slide.id || i}
                className={`
                  ${s.slide} 
                  ${isActive ? s.slideActive : ''} 
                  ${isPrev ? s.slidePrev : ''}
                `}
                aria-hidden={!isActive}
              >
                {/* DIRECT la pagina proiectului, nu la `/portofoliu#project-<id>`.
                    Varianta cu hash ateriza pe lista de portofoliu și lăsa
                    ancora să se bată cu `ScrollToTop` (care forțează scroll 0
                    la fiecare schimbare de rută) — de-acolo saltul/„buguiala"
                    de pe telefon. Aceeași formă de link ca pe cardurile din
                    Portofoliu (`/portofoliu/:slug`). */}
                {isLoaded && (
                  <Link
                    to={withLang(projectPath(slide), language)}
                    className={s.imgLink}
                    aria-label={`${t.hero.viewProject} ${slide.name}`}
                    /* slide-ul inactiv are aria-hidden; un link focalizabil in
                       el e eroare de accesibilitate (aria-hidden-focus) */
                    tabIndex={isActive ? 0 : -1}
                  >
                    <HeroPicture
                      src={coverSrc}
                      fallbackSizes={HERO_SIZES}
                      alt={slide.name}
                      className={s.img}
                      /* Atribute FIXE pe durata vieții elementului. Înainte:
                         `loading={isActive ? 'eager' : 'lazy'}` — când slide-ul
                         0 devenea „prev" (la prima trecere, ~4s), atributul se
                         schimba pe același <img>, Chrome îl reîncărca și îl
                         raporta ca LCP abia atunci (PSI: LCP 5,0s, deși poza
                         era pe ecran de la ~0,8s). Se randează doar slide-ul
                         activ și cel anterior, deci `lazy` nu ajuta oricum. */
                      loading="eager"
                      {...({ fetchpriority: i === 0 ? 'high' : 'low' } as any)}
                    />
                  </Link>
                )}
                
                <div className={s.overlay} aria-hidden="true" />
                
                <div className={`${s.caption} ${isActive ? s.captionVisible : ''}`}>
                  <span className={s.titleMask}>
                    <h2 className={s.title}>{slide.name}</h2>
                  </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2026-12-18, Vlad: „să nu mai avem deasupra lupei «Vezi proiectul», doar lupa” → etichetă goală (pe /renovare eticheta rămâne) */}
      <HeroCursor targetRef={containerRef} label="" />

      <div className={s.arrows}>
        <button
          className={`${s.arrow} ${s.arrowLeft} ${pressedArrow === 'left' ? s.arrowPressed : ''}`}
          onClick={prev}
          onPointerDown={() => setPressedArrow('left')}
          onPointerUp={() => setPressedArrow(null)}
          onPointerLeave={() => setPressedArrow(null)}
          onPointerCancel={() => setPressedArrow(null)}
          aria-label={t.hero.prevAria}
          type="button"
        >
          <IconChevronLeft size={24} strokeWidth={1.8} />
        </button>
        <button
          className={`${s.arrow} ${s.arrowRight} ${pressedArrow === 'right' ? s.arrowPressed : ''}`}
          onClick={next}
          onPointerDown={() => setPressedArrow('right')}
          onPointerUp={() => setPressedArrow(null)}
          onPointerLeave={() => setPressedArrow(null)}
          onPointerCancel={() => setPressedArrow(null)}
          aria-label={t.hero.nextAria}
          type="button"
        >
          <IconChevronRight size={24} strokeWidth={1.8} />
        </button>
      </div>

      {/* 2026-10-30, cerut de Vlad: bulinele și bara de progres de jos scoase de pe slider */}
      </div>
    </section>
  );
};

export default HeroProjectSlider;