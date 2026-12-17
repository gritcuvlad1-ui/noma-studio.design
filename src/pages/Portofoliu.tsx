import { saveListReturn } from '../utils/listReturn';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Head as Helmet } from 'vite-react-ssg';
import { m as motion, type Variants } from 'framer-motion';
import { useLanguage, withLang } from '../i18n/LanguageContext';
import type { Language } from '../i18n/types';
import { canonicalUrl, hreflangLinks, organizationSchema, breadcrumbSchema } from '../utils/seo';
import ImageSlider from '../components/ImageSlider';
import SectionHeader from '../components/SectionHeader';
import { cancelWarm, warmPicture } from '../utils/images';
import { projectPath } from '../utils/projectCover';
import { gallerySizes, generateEditorialRows } from '../utils/projectGallery';
import { usePortfolio } from '../context/PortfolioContext';
import type { Project } from '../data/projects';
import { projectDescription, projectLocation } from '../data/projects';
import { useRevealActive } from '../components/HomeReveal';
import './Portofoliu.css';

// Link animat cu framer-motion
const MotionLink = motion.create(Link);

// Poza fixă afișată pe cardul fiecărui proiect (index card → poziție în allImages).
// Dacă nu e setat aici, cardul folosește sliderul normal (project.images).
const cardCoverImage: Record<number, number> = {
  1: 3,  // Proiect 2 → poza 4 din allImages
  2: 22, // Proiect 3 → poza 23 din allImages
  3: 21, // Proiect 4 → IMG_6026 (după ștergerea pozei IMG_6025)
  5: 26, // Proiect 6 → poza 27 din allImages
  6: 15, // Proiect 7 → poza 16 din allImages
};

// Carduri care afișează doar prima poză din project.images (fără slider)
const cardFirstImageOnly = new Set<number>([0, 4]);

// Reveal premium pentru fiecare card de proiect.
/* FĂRĂ blur (2026-10-14, aceeași clasă ca galeria din /portofoliu/:id, raportat
   „scrolul e buguit”). Măsurat pe live, derulare cu rotița, Chrome desktop,
   2 rulări/variantă: cu `filter: blur(8px)` animat pe carduri = 11-34 cadre
   pierdute, înghețări de 117-583 ms; fără = 3 cadre, maxim 33-67 ms. Cardurile
   se reiau la fiecare intrare (useRevealActive), deci blur-ul se re-rasteriza
   la fiecare trecere. NU reintroduce. */
const cardVariants: Variants = {
  hidden: { opacity: 0, y: 40 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 1.5,
      ease: [0.16, 1, 0.3, 1],
      opacity: { duration: 1.2 },
    },
  },
};

/* Un card independent — hook-ul de reveal (useRevealActive) trebuie apelat
   o dată per instanță de componentă, deci NU poate sta direct în `.map()`
   la nivelul paginii (ar încălca regulile hook-urilor). Extras aici.
   2026-09-14 (cerut explicit — „tot situl la fel de fluid ca /curs"):
   înainte folosea `whileInView`+`viewport:{once:false, margin:'-12%'}` —
   un singur prag de declanșare, exact bug-ul documentat pe /curs („licărire
   haotică la pragul de declanșare" dacă userul se oprește cu scroll-ul
   exact acolo). Înlocuit cu HISTEREZIS (useRevealActive, deja stabilizat
   pe homepage) — apare la 25% vizibil, dispare doar la ieșire completă. */
const ProjectCard = ({
  project,
  index,
  coverIndex,
  language,
}: {
  project: Project;
  index: number;
  /* poziția în lista statică: coperta fiecărui proiect e legată de ea, nu de locul de pe ecran */
  coverIndex: number;
  language: Language;
}) => {
  const ref = useRef<HTMLAnchorElement>(null);
  const active = useRevealActive(ref, 0.25);
  /* Primele carduri (2026-10-24): intrarea la încărcare o face CSS-ul
     (.project-card--intro, Portofoliu.css), cu aceleași valori ca
     `cardVariants`, deci pornește odată cu HTML-ul, nu după JS. Înainte
     cardul stătea la opacity 0 până la hidratare ⇒ poza lui (elementul
     LCP pe telefon) apărea la ~5s în PageSpeed. Framer preia abia după
     prima intrare în ecran (ieșire/reintrare = reveal-ul obișnuit). */
  // primele 2: rândul de sus pe desktop; pe telefon și al doilea e în primul ecran
  const intro = index < 2;
  const [armed, setArmed] = useState(!intro);
  useEffect(() => {
    if (active) setArmed(true);
  }, [active]);
  const coverIdx = cardCoverImage[coverIndex];
  const sliderImages =
    project.coverImage
      ? [project.coverImage]
      : cardFirstImageOnly.has(coverIndex)
      ? project.images.slice(0, 1)
      : coverIdx !== undefined && project.allImages && project.allImages[coverIdx]
        ? [project.allImages[coverIdx]]
        /* 2026-11-05, cerut: proiectele fără copertă fixă (cele noi) au o singură poză, nu sliderul care schimbă pozele singur;
           restul cardurilor sunt deja așa. Galeria întreagă rămâne pe pagina proiectului. */
        : project.images.slice(0, 1);

  return (
    <MotionLink
      ref={ref}
      id={`project-${project.id}`}
      to={withLang(projectPath(project), language)}
      className={intro ? 'project-card project-card--intro' : 'project-card'}
      style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
      onClick={() => { if (ref.current) saveListReturn(project.id, ref.current.getBoundingClientRect().top); }}
      variants={cardVariants}
      initial={intro ? 'show' : 'hidden'}
      animate={!armed || active ? 'show' : 'hidden'}
    >
      <div className="project-slider">
        {/* grilă de 2 coloane pe desktop, 1 pe mobil */}
        {/* 2026-11-10: primele 2 carduri (primul ecran) cu prioritate mare, restul cu prioritate mică: se descarcă imediat,
            dar după primele (înainte toate 13 la egalitate). Nu lazy: Safari încarcă lazy abia lângă ecran ⇒ carduri goale la derulare */}
        <ImageSlider images={sliderImages} sizes="(min-width: 901px) 50vw, 100vw" priority={intro ? 'high' : 'low'} />
      </div>

      <div className="project-info">
        <div className="project-header">
          {/* h2 (nu h3): sub h1-ul paginii nu există niciun h2, deci h3 sărea un
              nivel (Lighthouse heading-order). Aspectul vine din .project-name. */}
          <h2 className="project-name">{project.name}</h2>
        </div>

        {/* 2026-11-20, cerut: fără an; locul și descrierea în limba paginii */}
        <div className="project-meta">
          <span>{projectLocation(project, language)}</span>
        </div>

        <p className="project-description">{projectDescription(project, language)}</p>
      </div>
    </MotionLink>
  );
};

const Portofoliu = () => {
  const location = useLocation();
  const { t, language } = useLanguage();
  const { projects, fromDb } = usePortfolio();
  /* 2026-11-05, cerut: proiectele noi apar PRIMELE. Lista statică se completează la coadă, deci aici se
     afișează inversat; cu datele din admin ordinea o dă `sort_order`, rămâne cum e. */
  const ordered = useMemo(
    () => projects.map((project, i) => ({ project, i })).sort((a, b) => (fromDb ? a.i - b.i : b.i - a.i)),
    [projects, fromDb],
  );
  const residential = useMemo(() => ordered.filter(({ project }) => project.tag !== 'Design Comercial'), [ordered]);
  const commercial = useMemo(() => ordered.filter(({ project }) => project.tag === 'Design Comercial'), [ordered]);
  /* 2026-11-16, cerut: două pagini, nu una cu ambele. /portofoliu = design rezidențial, /portofoliu/comercial = design comercial */
  const isCommercial = /(^|\/)portofoliu\/comercial\/?$/.test(location.pathname);
  const list = isCommercial ? commercial : residential;
  const pagePath = isCommercial ? '/portofoliu/comercial' : '/portofoliu';
  const canonical = canonicalUrl(pagePath, language);
  const seoTitle = isCommercial ? t.seo.portfolioCommercialTitle : t.seo.portfolioTitle;
  const seoDesc = isCommercial ? t.seo.portfolioCommercialDescription : t.seo.portfolioDescription;
  const seoOgTitle = isCommercial ? t.seo.portfolioCommercialOgTitle : t.seo.portfolioOgTitle;
  const seoOgDesc = isCommercial ? t.seo.portfolioCommercialOgDescription : t.seo.portfolioOgDescription;

  /* Preîncarcă poza hero a fiecărui proiect cât timp userul e pe portofoliu,
     ca la tap pe card poza principală să fie deja în cache (raportat: „poza
     principală apare un pic întârziată" pe telefon).

     Cheia: `imageSrcset` + `imageSizes` IDENTICE cu cele de pe <img>-ul din
     ProjectDetails. Înainte se prefetch-a `project.images[0]` gol (mereu
     originalul), dar hero-ul alege varianta după lățimea ecranului — pe
     desktop ajunge la `-lg`, pe mobil la altceva; browserul descărca deci
     una la prefetch și ALTA la afișare, adică exact dublu, iar întârzierea
     rămânea. Cu descriptorii identici, browserul preîncarcă fix varianta pe
     care o va folosi. */
  /* 2026-10-27 („deschid un proiect pe telefon și primele poze stau albe"):
     măsurat pe drumul real (Portofoliu → click pe proiect, telefon CPU×6, 4G),
     primele 2 rânduri din galerie se cereau abia la deschidere și stăteau albe
     ~0,5 s (până la 1,3 s la încărcare directă). Acum, cât userul e aici, pe timp
     liber, se descarcă hero-ul + primele 4 rânduri ale fiecărui proiect (pe telefon celulele au 80-175px, deci 4 rânduri încap în primul ecran de sub hero), prin
     <picture> detașat cu ACELEAȘI sizes/srcset ca pe pagina proiectului (o
     singură descărcare). Înlocuiește `<link rel=prefetch>` (Safari nu-l știe).
     Nu rulează cu „economisire de date" activă. */
  /* 2026-11-10 („tot mai greu, pagina de detalii apare strașnic de greu”): varianta de mai sus cerea DEODATĂ hero + 4 rânduri
     pentru TOATE proiectele (~130 de poze la 13 proiecte, crește cu fiecare proiect nou). Măsurat pe telefon 4G: după tap,
     poza principală a proiectului aștepta ~1,3 s la coadă după ele (mai încet decât la deschidere directă, 1,6 s cu tot cu
     JS). Acum: coadă cu 3 descărcări odată, pornită abia după ce pagina s-a încărcat, doar pentru proiectele al căror card
     se vede; la atingerea unui card coada se golește și hero-ul lui pleacă imediat cu prioritate mare; la ieșire din pagină
     se opresc descărcările rămase, ca pagina de detalii să aibă conexiunea liberă. */
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;
    const byId = new Map(projects.map((p) => [`project-${p.id}`, p]));
    const queued = new Set<string>();
    type Task = [src: string, sizes: string, thumbs: boolean, key: string];
    const heroes: Task[] = []; // pozele principale: înaintea rândurilor, ultimul card văzut primul
    const queue: Task[] = [];
    const inflight = new Map<HTMLImageElement, string>();
    const boosted = new Set<string>();
    let ready = false;
    let stopped = false;
    const pump = () => {
      while (ready && !stopped && inflight.size < 3 && (heroes.length || queue.length)) {
        const [src, sizes, thumbs, key] = (heroes.shift() ?? queue.shift())!;
        const img = warmPicture(src, sizes, thumbs);
        inflight.set(img, key);
        const done = () => { inflight.delete(img); pump(); };
        img.onload = done;
        img.onerror = done;
      }
    };
    const tasksOf = (project: Project): Task[] => {
      const key = `project-${project.id}`;
      const out: Task[] = [];
      const hero = project.heroImage ?? project.images[0];
      if (hero) out.push([hero, '100vw', false, key]);
      generateEditorialRows(project.allImages || project.images).slice(0, 4).forEach((row) => row.items.forEach((item) => {
        if (item.img) out.push([item.img, gallerySizes(item, row.type), true, key]);
      }));
      return out;
    };
    const enqueue = (key: string) => {
      const project = byId.get(key);
      if (!project || queued.has(key)) return;
      queued.add(key);
      const [hero, ...rows] = tasksOf(project);
      if (hero) heroes.unshift(hero);
      queue.push(...rows);
      pump();
    };
    // atingere / mouse pe card: hero-ul lui acum, cu prioritate mare; restul cozii așteaptă
    const boost = (e: Event) => {
      const card = (e.target as Element | null)?.closest?.('.project-card');
      const project = card && byId.get(card.id);
      if (!project || boosted.has(card.id)) return;
      boosted.add(card.id);
      const [first, ...rest] = tasksOf(project);
      queue.length = 0;
      heroes.length = 0;
      queued.add(card.id);
      if (first) warmPicture(first[0], first[1], first[2], 'high');
      queue.push(...rest);
      ready = true;
      pump();
    };
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) enqueue(en.target.id);
    }), { threshold: 0.4 });
    document.querySelectorAll('.portofoliu .project-card').forEach((el) => io.observe(el));
    document.addEventListener('pointerdown', boost, { passive: true });
    document.addEventListener('mouseover', boost, { passive: true });
    // pornește după pozele paginii (evenimentul load) și un moment liber
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    let idleId = 0;
    const start = () => {
      const go = () => { ready = true; pump(); };
      idleId = w.requestIdleCallback ? w.requestIdleCallback(go, { timeout: 2000 }) : window.setTimeout(go, 300);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      stopped = true;
      io.disconnect();
      document.removeEventListener('pointerdown', boost);
      document.removeEventListener('mouseover', boost);
      window.removeEventListener('load', start);
      if (w.cancelIdleCallback) w.cancelIdleCallback(idleId); else clearTimeout(idleId);
      queue.length = 0;
      heroes.length = 0;
      inflight.forEach((key, img) => { if (!boosted.has(key)) cancelWarm(img); });
    };
  }, [projects]);

  /* Codul paginii de proiect (~11KB JS + ~21KB CSS), descărcat pe timp liber cât
     userul e pe portofoliu: e singura pagină în care se intră de aici. Pe telefon
     prefetch-ul general (App.tsx) pornește abia la atingerea linkului, iar tap-ul
     aștepta descărcarea (măsurat 2026-10-14: ~0.4s fără nicio reacție, apoi un
     ecran gol). Pe desktop era deja descărcat de prefetch-ul general. */
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    const load = () => { void import('./ProjectDetails'); };
    if (w.requestIdleCallback) {
      const idleId = w.requestIdleCallback(load, { timeout: 3000 });
      return () => w.cancelIdleCallback?.(idleId);
    }
    const timer = setTimeout(load, 1500);
    return () => clearTimeout(timer);
  }, []);

  // Scroll into view logic for hashes
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#project-', '');
      const element = document.getElementById(`project-${id}`);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
    }
  }, [location]);

  return (
    <div className="portofoliu">
      {/* fără Helmet propriu, pagina moștenea titlul + canonical-ul
          homepage-ului → Google o vedea ca duplicat al paginii principale */}
      <Helmet>
        <html lang={language} />
        <title>{seoTitle}</title>
        <meta name="description" content={seoDesc} />
        <link rel="canonical" href={canonical} />
        {hreflangLinks(pagePath)}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={seoOgTitle} />
        <meta property="og:description" content={seoOgDesc} />
        <meta property="og:url" content={canonical} />
        <meta property="og:image" content="https://noma.md/og-image.jpg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content={canonical} />
        <meta name="twitter:title" content={seoOgTitle} />
        <meta name="twitter:description" content={seoOgDesc} />
        <meta name="twitter:image" content="https://noma.md/og-image.jpg" />
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': [
              organizationSchema(language),
              {
                '@type': 'WebPage',
                '@id': `${canonical}#webpage`,
                url: canonical,
                name: seoOgTitle,
                description: seoDesc,
                breadcrumb: breadcrumbSchema(language, t.nav.home, [
                  { name: t.nav.portfolio, path: '/portofoliu' },
                  ...(isCommercial ? [{ name: t.portfolio.sectionCommercial, path: '/portofoliu/comercial' }] : []),
                ]),
              },
            ],
          })}
        </script>
      </Helmet>
      <section className="portofoliu-hero">
        <div className="container">
          <SectionHeader
            as="h1"
            title={isCommercial ? t.portfolio.pageTitleCommercial : t.portfolio.pageTitleResidential}
            className="portfolio-header"
            cssIntro
          />
          {/* 2026-11-21, cerut: un text sub titlu, propriu fiecărei pagini (rezidențiale / comerciale), „în stilul nostru, mai deosebit”: prima propoziție ca rând scurt cu majuscule distanțate,
              cele 3 puncte (semnul dintre texte de pe site), apoi restul, centrat, Jost subțire */}
          <div className="portfolio-intro">
            {/* 2026-11-21, cerut: eticheta mică „Explorează proiectele rezidențiale/comerciale” scoasă (repeta titlul paginii), cu cele trei puncte de sub ea. Textele rămân în i18n (introLead*). */}
            <p className="portfolio-intro__text">
              {/* textul lung pe desktop, varianta scurtă pe telefon (≤ 768 px, Portofoliu.css); amândouă sunt în HTML */}
              <span className="portfolio-intro__long">{isCommercial ? t.portfolio.introTextCommercial : t.portfolio.introTextResidential}</span>
              <span className="portfolio-intro__short">{isCommercial ? t.portfolio.introTextCommercialShort : t.portfolio.introTextResidentialShort}</span>
            </p>
          </div>
        </div>
      </section>

      <section className="projects-section">
        <div className="container">
          {/* un singur titlu pe pagină (cerut 2026-11-16): categoria e chiar H1, fără subtitlu mai mic dedesubt */}
          <div className={`projects-grid${list.length === 1 ? ' projects-grid--few' : ''}`}>
            {list.map(({ project, i }, index) => (
              <ProjectCard key={project.id} project={project} index={index} coverIndex={i} language={language} />
            ))}
          </div>
          {/* trimitere spre cealaltă categorie (pe tabletă, unde submeniul din bară nu se deschide la hover) */}
          <p className="portfolio-other">
            <Link to={withLang(isCommercial ? '/portofoliu' : '/portofoliu/comercial', language)}>
              <span className="po-arrow po-arrow--l" aria-hidden="true" />
              {isCommercial ? t.portfolio.otherResidential : t.portfolio.otherCommercial}
              <span className="po-arrow po-arrow--r" aria-hidden="true" />
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
};

export default Portofoliu;
