import { useState, useEffect, useMemo, useRef } from 'react';
import { m as motion, Variants } from 'framer-motion';
import { Head as Helmet } from 'vite-react-ssg';
import { useLanguage, withLang } from '../i18n/LanguageContext';
import type { Language } from '../i18n/types';
import { canonicalUrl, hreflangLinks, organizationSchema, ORG_ID } from '../utils/seo';
import { IconChevronDown } from '../components/PremiumIcons';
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
        numberOfItems: 3,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            item: {
              '@type': 'Service',
              name: t.services.serviceBasicName,
              description: t.services.serviceBasicDescription,
              offers: {
                '@type': 'Offer',
                price: '17',
                priceCurrency: 'EUR',
                /* prețul e pe m² ⇒ UnitPriceSpecification (`unitText` direct pe
                   Offer nu există în schema.org: avertisment în validator) */
                priceSpecification: {
                  '@type': 'UnitPriceSpecification',
                  price: '17',
                  priceCurrency: 'EUR',
                  unitCode: 'MTK',
                  unitText: 'm²',
                },
                availability: 'https://schema.org/InStock',
                url: `${SITE_URL}/contact`,
              },
              provider: { '@id': ORG_ID },
            },
          },
          {
            '@type': 'ListItem',
            position: 2,
            item: {
              '@type': 'Service',
              name: t.services.serviceTechnicName,
              description: t.services.serviceTechnicDescription,
              offers: {
                '@type': 'Offer',
                price: '28',
                priceCurrency: 'EUR',
                /* prețul e pe m² ⇒ UnitPriceSpecification (`unitText` direct pe
                   Offer nu există în schema.org: avertisment în validator) */
                priceSpecification: {
                  '@type': 'UnitPriceSpecification',
                  price: '28',
                  priceCurrency: 'EUR',
                  unitCode: 'MTK',
                  unitText: 'm²',
                },
                availability: 'https://schema.org/InStock',
                url: `${SITE_URL}/contact`,
              },
              provider: { '@id': ORG_ID },
            },
          },
          {
            '@type': 'ListItem',
            position: 3,
            item: {
              '@type': 'Service',
              name: t.services.serviceSignatureName,
              description: t.services.serviceSignatureDescription,
              offers: {
                '@type': 'Offer',
                price: '37',
                priceCurrency: 'EUR',
                /* prețul e pe m² ⇒ UnitPriceSpecification (`unitText` direct pe
                   Offer nu există în schema.org: avertisment în validator) */
                priceSpecification: {
                  '@type': 'UnitPriceSpecification',
                  price: '37',
                  priceCurrency: 'EUR',
                  unitCode: 'MTK',
                  unitText: 'm²',
                },
                availability: 'https://schema.org/InStock',
                url: `${SITE_URL}/contact`,
              },
              provider: { '@id': ORG_ID },
            },
          },
        ],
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

const Servicii = () => {
  const { language, t } = useLanguage();
  const canonical = canonicalUrl('/servicii', language);

  // isMobile determinat SINCRON la prima randare → mobilul folosește din start
  // varianta fără blur (altfel cardurile apar/rămân blurate)
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth <= 768
  );
  const [isPartnerVisitsExpanded, setIsPartnerVisitsExpanded] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  /* 2026-09-14 (cerut explicit — „tot situl la fel de fluid ca /curs"):
     cele 3 carduri de preț + blocul de topice foloseau `whileInView` +
     `viewport:{once:false, margin/amount unic}` — exact bug-ul documentat
     pe /curs („licărire haotică la pragul de declanșare" dacă userul se
     oprește cu scroll-ul exact acolo). Înlocuit cu histerezis
     (useRevealActive, HomeReveal.tsx) — apare la prag, dispare doar la
     ieșire completă din ecran, nicio poziție de scroll nu poate oscila. */
  const pricingBasicRef = useRef<HTMLElement>(null);
  const pricingBasicActive = useRevealActive(pricingBasicRef, 0.25);
  const pricingTehnicRef = useRef<HTMLElement>(null);
  const pricingTehnicActive = useRevealActive(pricingTehnicRef, 0.25);
  const pricingSignatureRef = useRef<HTMLElement>(null);
  const pricingSignatureActive = useRevealActive(pricingSignatureRef, 0.25);
  const basicSettled = useSettled(pricingBasicActive);
  const tehnicSettled = useSettled(pricingTehnicActive);
  const signatureSettled = useSettled(pricingSignatureActive);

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

  // Carduri pline de TEXT → FĂRĂ blur (blur pe text licărește pe iOS).
  // Doar opacity + slide-up = la fel de elegant, dar perfect smooth.
  const cardVariants: Variants = {
    initial: { opacity: 0, y: 40 },
    animate: (settled: boolean) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      transition: settled
        ? { duration: 0.6, ease: HOVER_EASE }
        : { duration: 1.2, ease: [0.16, 1, 0.3, 1] },
    }),
    /* `transformOrigin: 50% 0` pe carduri (2026-10-25): cu originea în centru,
       cât cardul mărit crește (sublista „vizite”), rândurile de deasupra
       alunecau în sus ~1.4px ⇒ „vibrează”. Mărit de sus, partea de sus stă pe loc. */
    hover: { scale: 1.02, y: -8, transition: { duration: 0.6, ease: HOVER_EASE } },
  };

  const featuredVariants: Variants = {
    initial: { opacity: 0, y: 40 },
    animate: (settled: boolean) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      transition: settled
        ? { duration: 0.6, ease: HOVER_EASE }
        : { duration: 1.2, ease: [0.16, 1, 0.3, 1] },
    }),
    hover: { scale: 1.03, y: -10, transition: { duration: 0.6, ease: HOVER_EASE } },
  };

  const schemaData = useMemo(() => getSchemaData(language, t), [language, t]);


  // Imaginile au suprafață proprie → blur-ul e ok și dă profunzime.
  const mediaItem: Variants = {
    hidden: { opacity: 0, y: 30, filter: 'blur(8px)' },
    show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 1.2, ease: EASE } },
  };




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

              {/* BASIC */}
              <motion.article
                ref={pricingBasicRef}
                className="pricing-card"
                itemScope
                itemType="https://schema.org/Service"
                variants={cardVariants}
                initial="initial"
                animate={pricingBasicActive ? "animate" : "initial"}
                custom={basicSettled}
                whileHover={!isMobile ? "hover" : undefined}
                whileFocus={!isMobile ? "hover" : undefined}
                style={{ willChange: "transform, opacity", transformOrigin: "50% 0" }}
              >
                <div className="pricing-card-header-mobile">
                  <h3 className="pricing-title" itemProp="name">{t.services.basicTitle}</h3>
                  <div className="pricing-price" aria-label={t.services.priceAriaLabel.replace('{price}', '17')} itemProp="offers" itemScope itemType="https://schema.org/Offer">
                    <span itemProp="price" content="17">17€</span>/m²
                    <meta itemProp="priceCurrency" content="EUR" />
                    <meta itemProp="availability" content="https://schema.org/InStock" />
                  </div>
                </div>
                <ul className="pricing-features" aria-label={t.services.packageIncludesAria.replace('{package}', t.services.basicTitle)}>
                  <li className="feature-item"><CheckIcon /><span>{t.services.features.siteVisit}</span></li>
                  <li className="feature-item"><CheckIcon /><span>{t.services.features.surveyPlan}</span></li>
                  <li className="feature-item"><CheckIcon /><span>{t.services.features.furniturePlan}</span></li>
                  <li className="feature-item"><CheckIcon /><span>{t.services.features.partitionPlan}</span></li>
                  <li className="feature-item"><CheckIcon /><span>{t.services.features.renders3d}</span></li>
                </ul>
                <div className="pricing-card-footer">
                  <Magnetic strength={0.22} className="pricing-cta-magnetic">
                    <a href={`${withLang('/contact', language)}?package=basic`} className="pricing-card__link">
                      {t.services.requestOffer}
                    </a>
                  </Magnetic>
                </div>
                <a href={`${withLang('/contact', language)}?package=basic`} className="pricing-cta-overlay" aria-label={t.services.requestOfferAria.replace('{package}', t.services.basicTitle).replace('{price}', '17')}>
                  &nbsp;
                </a>
              </motion.article>

              {/* TEHNIC - Apare primul */}
              <motion.article
                ref={pricingTehnicRef}
                className="pricing-card featured"
                aria-label={t.services.recommendedAria}
                itemScope
                itemType="https://schema.org/Service"
                variants={featuredVariants}
                initial="initial"
                animate={pricingTehnicActive ? "animate" : "initial"}
                custom={tehnicSettled}
                whileHover={!isMobile ? "hover" : undefined}
                whileFocus={!isMobile ? "hover" : undefined}
                style={{ willChange: "transform, opacity", transformOrigin: "50% 0" }}
              >
                <div className="pricing-card-header-mobile">
                  <h3 className="pricing-title" itemProp="name">{t.services.technicTitle}</h3>
                  <div className="pricing-price" aria-label={t.services.priceAriaLabel.replace('{price}', '28')} itemProp="offers" itemScope itemType="https://schema.org/Offer">
                    <span itemProp="price" content="28">28€</span>/m²
                    <meta itemProp="priceCurrency" content="EUR" />
                    <meta itemProp="availability" content="https://schema.org/InStock" />
                  </div>
                </div>
                <ul className="pricing-features" aria-label={t.services.packageIncludesAria.replace('{package}', t.services.technicTitle)}>
                  <li className="feature-item"><CheckIcon /><span>{t.services.features.techAlbum}</span></li>
                  <li className="feature-item"><CheckIcon /><span>{t.services.features.furnitureVariants}</span></li>
                  <li className="feature-item"><CheckIcon /><span>{t.services.features.renders3dModifiable}</span></li>
                  <li className="feature-item"><CheckIcon /><span>{t.services.features.postConsultancy}</span></li>
                </ul>
                <div className="pricing-card-footer">
                  <Magnetic strength={0.22} className="pricing-cta-magnetic">
                    <a href={`${withLang('/contact', language)}?package=tehnic`} className="pricing-card__link">
                      {t.services.requestOffer}
                    </a>
                  </Magnetic>
                </div>
                <a href={`${withLang('/contact', language)}?package=tehnic`} className="pricing-cta-overlay" aria-label={t.services.requestOfferAria.replace('{package}', t.services.technicTitle).replace('{price}', '28')}>
                  &nbsp;
                </a>
              </motion.article>

              {/* SIGNATURE */}
              <motion.article
                ref={pricingSignatureRef}
                className="pricing-card"
                itemScope
                itemType="https://schema.org/Service"
                variants={cardVariants}
                initial="initial"
                animate={pricingSignatureActive ? "animate" : "initial"}
                custom={signatureSettled}
                whileHover={!isMobile ? "hover" : undefined}
                whileFocus={!isMobile ? "hover" : undefined}
                style={{ willChange: "transform, opacity", transformOrigin: "50% 0" }}
              >
                <div className="pricing-card-header-mobile">
                  <h3 className="pricing-title" itemProp="name">{t.services.signatureTitle}</h3>
                  <div className="pricing-price" aria-label={t.services.priceAriaLabel.replace('{price}', '37')} itemProp="offers" itemScope itemType="https://schema.org/Offer">
                    <span itemProp="price" content="37">37€</span>/m²
                    <meta itemProp="priceCurrency" content="EUR" />
                    <meta itemProp="availability" content="https://schema.org/InStock" />
                  </div>
                </div>
                <ul className="pricing-features" aria-label={t.services.packageIncludesAria.replace('{package}', t.services.signatureTitle)}>
                  <li className="feature-item"><CheckIcon /><span>{t.services.features.interiorCompartments}</span></li>
                  <li className="feature-item"><CheckIcon /><span>{t.services.features.siteSupervision}</span></li>
                  <li className="feature-item"><CheckIcon /><span>{t.services.features.postConsultancy}</span></li>
                  <li 
                    className="feature-item partner-visits-toggle" 
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsPartnerVisitsExpanded(!isPartnerVisitsExpanded);
                    }}
                    style={{ position: 'relative', zIndex: 12, cursor: 'pointer' }}
                  >
                    <CheckIcon />
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', width: '100%' }}>
                      {t.services.features.partnerVisits}
                      <IconChevronDown size={14} style={{ transition: 'transform 0.3s ease', transform: isPartnerVisitsExpanded ? 'rotate(180deg)' : 'rotate(0deg)', color: '#b8956a' }} />
                    </span>
                  </li>
                  {/* Acordeon din CSS (grid 0fr → 1fr, Servicii.css .pv-collapse), mereu
                      montat. Înainte: framer `height: 'auto'`, care își măsura ținta
                      cu cardul MĂRIT la hover (scale 1.02) ⇒ la final totul tresărea
                      ~3px; plus `gap`-ul listei apărea instant (10px). Măsurat cadru
                      cu cadru 2026-10-25. */}
                  <li className={`pv-collapse${isPartnerVisitsExpanded ? ' is-open' : ''}`} aria-hidden={!isPartnerVisitsExpanded}>
                    <div className="pv-inner">
                      <ul className="partner-visits-sublist" style={{ listStyle: 'none', padding: 0, margin: '4px 0 8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <li className="feature-subitem"><span style={{ color: '#b8956a', marginRight: '6px' }}>•</span>{t.services.features.flooring}</li>
                          <li className="feature-subitem"><span style={{ color: '#b8956a', marginRight: '6px' }}>•</span>{t.services.features.lighting}</li>
                          <li className="feature-subitem"><span style={{ color: '#b8956a', marginRight: '6px' }}>•</span>{t.services.features.hardFurniture}</li>
                          <li className="feature-subitem"><span style={{ color: '#b8956a', marginRight: '6px' }}>•</span>{t.services.features.softFurniture}</li>
                          <li className="feature-subitem"><span style={{ color: '#b8956a', marginRight: '6px' }}>•</span>{t.services.features.sanitary}</li>
                        </ul>
                    </div>
                  </li>
                  {/* 2026-10-30: ca restul punctelor (cristal + text), fără ramă separată */}
                  <li className="feature-item"><CheckIcon /><span>{t.services.signatureWarning}</span></li>
                </ul>
                <div className="pricing-card-footer">
                  <Magnetic strength={0.22} className="pricing-cta-magnetic">
                    <a href={`${withLang('/contact', language)}?package=signature`} className="pricing-card__link">
                      {t.services.requestOffer}
                    </a>
                  </Magnetic>
                </div>
                <a href={`${withLang('/contact', language)}?package=signature`} className="pricing-cta-overlay" aria-label={t.services.requestOfferAria.replace('{package}', t.services.signatureTitle).replace('{price}', '37')}>
                  &nbsp;
                </a>
              </motion.article>

            </div>
          </div>
        </section>

      </main>

      {/* ── LIGHTBOX MODAL VIEWER ── */}
    </>
  );
};

export default Servicii;