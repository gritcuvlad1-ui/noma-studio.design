import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { m as motion, Variants } from 'framer-motion';
import { Head as Helmet } from 'vite-react-ssg';
import { useLanguage, withLang } from '../i18n/LanguageContext';
import type { Language } from '../i18n/types';
import { canonicalUrl, hreflangLinks, organizationSchema, ORG_ID } from '../utils/seo';
import PackageSheet from '../components/PackageSheet';
import { PACKAGES, packagePrice, pricePrefix, priceAmount, sqm, type PackageData } from '../data/packages';
import { Magnetic } from '../components/Magnetic';
import SectionHeader from '../components/SectionHeader';
import ResponsivePicture from '../components/ResponsivePicture';
import { useRevealActive } from '../components/HomeReveal';
import './Servicii.css';

const SITE_URL = 'https://noma.md';
// era `/og-servicii.jpg` — fișier inexistent (404 la partajare pe
// Facebook/WhatsApp/Twitter); repointat spre og-image.jpg, singurul real.
const OG_IMAGE = `${SITE_URL}/og-image.jpg`;
const EASE = [0.16, 1, 0.3, 1] as const;
/* Curba ridicării la hover pe carduri (2026-10-29: „prea rapid”). EASE de mai sus
   (expo-out) face ~90% din mișcare în primele ~0.2s și se simte brusc; asta (cubic-out)
   o întinde, fără să schimbe durata sau distanța. */
const HOVER_EASE = [0.33, 1, 0.68, 1] as const;

/* `true` la ~1.5s după ce cardul a apărut (apariția durează 1.2s). Ieșirea din hover
   revine la varianta `animate`, deci folosea tranziția ei de apariție (1.2s, expo) și
   cardul „sărea” înapoi. După ce s-a așezat, `animate` primește o tranziție blândă,
   simetrică cu cea de la intrarea mouse-ului. Apariția la scroll rămâne neschimbată. */
function useSettled(active: boolean) {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    setSettled(false);
    if (!active) return;
    const id = window.setTimeout(() => setSettled(true), 1500);
    return () => window.clearTimeout(id);
  }, [active]);
  return settled;
}
const INLANG: Record<string, string> = { ro: 'ro-MD', ru: 'ru-MD', en: 'en' };

function getSchemaData(language: Language, t: ReturnType<typeof useLanguage>['t']) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organizationSchema(language),
      {
        '@type': 'WebPage',
        '@id': `${SITE_URL}/servicii/#webpage`,
        url: `${SITE_URL}/servicii`,
        name: t.seo.serviciiOgTitle,
        description: t.seo.serviciiDescription,
        inLanguage: INLANG[language] ?? 'ro-MD',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        breadcrumb: {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: t.nav.home, item: SITE_URL },
            { '@type': 'ListItem', position: 2, name: t.nav.services, item: `${SITE_URL}/servicii` },
          ],
        },
      },
      {
        '@type': 'ItemList',
        '@id': `${SITE_URL}/servicii/#packages`,
        name: t.services.itemListName,
        description: t.services.itemListDescription,
        numberOfItems: PACKAGES.length,
        itemListElement: PACKAGES.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'Service',
            name: `NOMA ${p.name}`,
            description: p.features[language].join(', '),
            provider: { '@id': ORG_ID },
            ...(p.price !== null && {
              offers: {
                '@type': 'Offer',
                price: String(p.price),
                priceCurrency: 'EUR',
                /* prețul e pe m² ⇒ UnitPriceSpecification; „de la” ⇒ minPrice */
                priceSpecification: {
                  '@type': 'UnitPriceSpecification',
                  ...(p.from ? { minPrice: String(p.price) } : { price: String(p.price) }),
                  priceCurrency: 'EUR',
                  unitCode: 'MTK',
                  unitText: 'm²',
                },
                availability: 'https://schema.org/InStock',
                url: `${SITE_URL}/contact`,
              },
            }),
          },
        })),
      },
    ],
  };
}

const CheckIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M6 4.5H18L21 8.7L12 20L3 8.7L6 4.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M3 8.7H21M6 4.5L7.5 8.7L12 20M18 4.5L16.5 8.7L12 20" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" opacity="0.45" />
  </svg>
);

// Carduri pline de TEXT → FĂRĂ blur (blur pe text licărește pe iOS). Doar opacity + slide-up.
const cardVariants: Variants = {
  initial: { opacity: 0, y: 40 },
  animate: (settled: boolean) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: settled ? { duration: 0.6, ease: HOVER_EASE } : { duration: 1.2, ease: EASE },
  }),
  /* `transformOrigin: 50% 0` pe carduri (2026-10-25): mărit de sus, partea de sus stă pe loc */
  hover: { scale: 1.02, y: -8, transition: { duration: 0.6, ease: HOVER_EASE } },
};

function PackageCard({ p, isMobile, onDetails }: { p: PackageData; isMobile: boolean; onDetails: (p: PackageData) => void }) {
  const { language, t } = useLanguage();
  /* histerezis (useRevealActive), nu `whileInView`: cu prag unic cardul licărea la limita de declanșare (2026-09-14) */
  const ref = useRef<HTMLElement>(null);
  const active = useRevealActive(ref, 0.25);
  const settled = useSettled(active);
  const href = `${withLang('/contact', language)}?package=${p.id}`;
  const price = packagePrice(p, language);
  return (
    <motion.article
      ref={ref}
      className="pricing-card"
      itemScope
      itemType="https://schema.org/Service"
      variants={cardVariants}
      initial="initial"
      animate={active ? 'animate' : 'initial'}
      custom={settled}
      whileHover={!isMobile ? 'hover' : undefined}
      whileFocus={!isMobile ? 'hover' : undefined}
      style={{ willChange: 'transform, opacity', transformOrigin: '50% 0' }}
    >
      <div className="pricing-card-header-mobile">
        <h3 className="pricing-title" itemProp="name">{p.name}</h3>
        {/* Full n-are preț în antet (2026-11-25): renovarea cu prețul ei e în listă, după cuvântul „Renovare” */}
        {p.price !== null && (
          <div className="pricing-price" itemProp="offers" itemScope itemType="https://schema.org/Offer">
            {pricePrefix(p, language) && <small className="pricing-from">{pricePrefix(p, language)} </small>}
            <span itemProp="price" content={String(p.price)}>{priceAmount(p, language)}</span>/{sqm(language)}
            <meta itemProp="priceCurrency" content="EUR" />
            <meta itemProp="availability" content="https://schema.org/InStock" />
          </div>
        )}
      </div>
      <ul className="pricing-features" aria-label={t.services.packageIncludesAria.replace('{package}', p.name)}>
        {p.features[language].map((f) => (
          <li key={f} className="feature-item"><CheckIcon /><span>{f}</span></li>
        ))}
      </ul>
      {/* 2026-12-18, cerut de Vlad: butonul „Detalii” (ducea la articolul de blog) scos; în locul lui un link care NU schimbă pagina:
          ridică de jos panoul cu conținutul pachetului (PackageSheet). Stă DEASUPRA liniei delimitatoare, fără subliniere, între două
          săgeți drepte, de desen tehnic (.pk-arrow, Servicii.css; cele ondulate de pe /portofoliu au fost respinse aici: „prea jucăușe”). */}
      <div className="pricing-card__more-row">
        <button
          type="button"
          className="pricing-card__more"
          onClick={() => onDetails(p)}
          aria-haspopup="dialog"
          aria-label={t.services.packageDetailsAria.replace('{package}', p.name)}
        >
          <span className="pk-arrow pk-arrow--l" aria-hidden="true" />
          {t.services.packageDetails}
          <span className="pk-arrow pk-arrow--r" aria-hidden="true" />
        </button>
      </div>
      <div className="pricing-card-footer">
        <Magnetic strength={0.22} className="pricing-cta-magnetic">
          <a href={href} className="pricing-card__link">{t.services.requestOffer}</a>
        </Magnetic>
      </div>
      <a href={href} className="pricing-cta-overlay" aria-label={`${t.services.requestOfferAria.replace('{package}', p.name)}${price ? `: ${price}` : ''}`}>
        &nbsp;
      </a>
    </motion.article>
  );
}

const Servicii = () => {
  const { language, t } = useLanguage();
  const canonical = canonicalUrl('/servicii', language);

  // isMobile determinat SINCRON la prima randare → mobilul folosește din start
  // varianta fără blur (altfel cardurile apar/rămân blurate)
  /* panoul „Vezi ce conține acest pachet”: pachetul deschis (null = închis) */
  const [sheet, setSheet] = useState<PackageData | null>(null);
  const closeSheet = useCallback(() => setSheet(null), []);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth <= 768
  );

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  /* 2026-09-14: Lenis (desktop) ține un plafon de scroll (`limit`) recitit
     printr-un ResizeObserver DEBOUNCED intern (~250ms) — orice conținut
     care-și schimbă înălțimea printr-o TRANZIȚIE (aici:
     „vizite parteneri" din cardul SIGNATURE, ambele `max-height`/`height`
     animate) las-ă plafonul STALE cât durează tranziția, iar userul simte
     asta ca „toată pagina se mișcă singură" la click — exact bug-ul
     documentat pe /curs (acordeonul FAQ de-acolo). Fix identic: RO pe
     containerul care-și schimbă înălțimea, `lenis.resize()` la fiecare
     schimbare — nu un timer ghicit pe durata tranziției CSS. */
  useEffect(() => {
    const targets = [
      document.querySelector<HTMLElement>('.pricing-grid'),
    ].filter((el): el is HTMLElement => el !== null);
    if (targets.length === 0) return;
    const ro = new ResizeObserver(() => { window.__lenis?.resize(); });
    targets.forEach((el) => ro.observe(el));
    return () => ro.disconnect();
  }, []);

  const schemaData = useMemo(() => getSchemaData(language, t), [language, t]);


  return (
    <>
      <Helmet>
        <html lang={language} />
        <title>{t.seo.serviciiTitle}</title>
        <meta name="description" content={t.seo.serviciiDescription} />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <meta name="author" content="NOMA Design" />
        <link rel="canonical" href={canonical} />
        {hreflangLinks('/servicii')}

        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonical} />
        <meta property="og:title" content={t.seo.serviciiOgTitle} />
        <meta property="og:description" content={t.seo.serviciiOgDescription} />
        <meta property="og:image" content={OG_IMAGE} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={t.services.ogImageAlt} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content={canonical} />
        <meta name="twitter:title" content={t.seo.serviciiOgTitle} />
        <meta name="twitter:description" content={t.seo.serviciiOgDescription} />
        <meta name="twitter:image" content={OG_IMAGE} />
        <meta name="twitter:image:alt" content={t.services.twitterImageAlt} />

        <script type="application/ld+json">{JSON.stringify(schemaData)}</script>
      </Helmet>

      <main className="servicii" role="main" id="main-content">

        {/* ── HERO ─────────────────────────────────────── */}
        <section className="servicii-hero" aria-labelledby="servicii-heading">
          <div className="container">
            {/* Fără subtitlu, cerut explicit. Fraza cu intervalul de preț a
                fost mutată în articolul de blog dedicat
                (`/blog/cat-costa-un-proiect-de-design-interior`), unde e
                explicată pe larg. Pentru AEO: fiecare pachet are `Offer` cu preț
                real în schema ItemList (vezi getSchemaData), iar întrebările
                frecvente (cu „cât costă") sunt pe pagina /intrebari-frecvente,
                legată din subsol (mutate de aici 2026-11-17). */}
            <SectionHeader as="h1" title={t.services.pageTitle} />
          </div>
        </section>

        {/* ── EDITORIAL MANIFESTO QUOTE ── */}
        <section className="servicii-quote-section" aria-label={t.services.manifestoAria}>
          <div className="servicii-quote-wrapper">
            <div className="servicii-quote-drawing-container">
              {/* OBIECT CU OBIECT (2026-10-29): fiecare obiect 3D e un element separat,
                  poziționat individual (randate în Blender cu aceeași cameră, deci aceeași
                  perspectivă și scară: ~/tools/blender/scena_tablou.py ... separat).
                  Fundal transparent, fără umbre pe pagină. Pozițiile (% din container) vin
                  din decupajul automat al randărilor. Toate 4 cântăresc 8-15 KB în AVIF. */}
              {/* loading="lazy" pe toate pozele scenei: secțiunea e display:none sub 1025px și o
                  poză lazy ascunsă nu se descarcă deloc pe telefon/tabletă (cu fetchPriority="high"
                  se descărcau ~24 KB cu prioritate mare, în concurență cu prima poză a paginii) */}
              {/* podeaua: plăci de travertin greige ca în referința lui Vlad (Blender, ~/tools/blender/parchet.py … piatra), rândurile se
                  termină în trepte, iar banda iese din container spre marginile ecranului */}
              <ResponsivePicture className="servicii-parchet" src="/servicii/scena-podea-travertin.webp" sizes="100vw" alt="" width={3220} height={122} loading="lazy" decoding="async" />
              {/* lampa cu arc, în același cafeniu mat ca ghiveciul și rama (2026-10-30) */}
              <ResponsivePicture className="servicii-obj servicii-obj--lampa" src="/servicii/scena-lampa-maro.webp" sizes="186px" alt="" width={371} height={580} loading="lazy" decoding="async" />
              <ResponsivePicture className="servicii-obj servicii-obj--fotoliu-verde" src="/servicii/scena-fotoliu-stabil.webp" sizes="132px" alt="" width={263} height={263} loading="lazy" decoding="async" />
              <div className="servicii-obj servicii-obj--tablou">
                <ResponsivePicture className="servicii-obj-tablou-img" src="/servicii/scena-tablou-cafeniu.webp" sizes="478px" alt="" width={956} height={288} loading="lazy" decoding="async" />
                {/* Textul stă PE pânza tabloului (HTML, RO/RU/EN); 2026-11-04, cerut: înlocuiește citatul Coco Chanel */}
                <div className="servicii-quote-overlay">
                  <p className="servicii-quote-text">{t.services.canvasText}</p>
                </div>
              </div>
              <ResponsivePicture className="servicii-obj servicii-obj--ghiveci" src="/servicii/scena-maslin-scanat.webp" sizes="143px" alt="" width={286} height={517} loading="lazy" decoding="async" />
            </div>
          </div>
        </section>

        {/* ── PRICING ──────────────────────────────────── */}
        <section className="pricing-section" aria-labelledby="pricing-heading">
          <h2 id="pricing-heading" className="sr-only">{t.services.pricingSrHeading}</h2>
          <div className="container">
            {/* Răspuns-întâi (Faza 3, AEO): fraza care spune explicit prețul
                NU a dispărut, s-a MUTAT ca subtitlu sub H1 (vezi HERO) —
                aceeași funcție, poziție mai bună, fără s-o repetăm de două
                ori pe aceeași pagină. */}
            <div className="pricing-grid">

              {PACKAGES.map((p) => <PackageCard key={p.id} p={p} isMobile={isMobile} onDetails={setSheet} />)}

            </div>
          </div>
        </section>

      </main>

      {/* ── LIGHTBOX MODAL VIEWER ── */}
      <PackageSheet
        pkg={sheet}
        language={language}
        onClose={closeSheet}
      />
    </>
  );
};

export default Servicii;