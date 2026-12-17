import { useRef, useMemo, lazy, Suspense } from 'react';
import { Head as Helmet } from 'vite-react-ssg';
import { RevealCard, RevealFog } from '../components/HomeReveal';
import HeroProjectSlider from '../components/HeroProjectSlider';
import NomaAboutSection from '../components/NomaAboutSection';
import FallPhoto from '../components/FallPhoto';
import Footer from '../components/Footer';
// Formularul (validare, selector de telefon, micșorarea pozelor: ~31 KB JS +
// stiluri) se cere abia când ajungi la ~1000px de el. Importat static, intra
// în tot ce descărca pagina înainte de primul ecran (PageSpeed, 2026-10-23).
const SERVICES_WORD: Record<string, string> = { ro: 'serviciile noastre', ru: 'наши услуги', en: 'our services' };

const HomeContactForm = lazy(() => import('../components/HomeContactForm'));
import { usePortfolio } from '../context/PortfolioContext';
import type { Project } from '../data/projects';
import { projectSlug } from '../utils/projectCover';
import { rich } from '../utils/rich';

/* prima secțiune (sliderul pe tot ecranul): doar aceste proiecte, în ordinea asta */
const HERO_SLUGS = ['hyth', 'satul-german', 'resedinta-nuc', 'apartament-travertin', 'casa-orizont']; /* 2026-11-19, cerut: 5 proiecte; 2026-11-21: ASV1 (Travertin) în locul lui SGS3 (Măslina) */
import { useLanguage } from '../i18n/LanguageContext';
import { SITE_URL, canonicalUrl, hreflangLinks, organizationSchema, founderSchema, founderMihaelaSchema } from '../utils/seo';
import type { Language } from '../i18n/types';
import { useNearViewport } from '../utils/useNearViewport';
import './Home.css';

const INLANG: Record<string, string> = { ro: 'ro-MD', ru: 'ru-MD', en: 'en' };

function getStructuredData(language: Language) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organizationSchema(language),
      founderSchema(language),
      founderMihaelaSchema(language),
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: 'NOMA Design',
        publisher: { '@id': `${SITE_URL}/#organization` },
        inLanguage: INLANG[language] ?? 'ro-MD',
      },
    ],
  };
}



const Home = () => {
  const { projects } = usePortfolio();
  /* 2026-11-10, cerut de Vlad: în prima secțiune doar cele mai bune proiecte, în ordinea asta; Portofoliul le are pe toate.
     Dacă niciunul nu se găsește (ex. date din admin cu alte adrese), rămân toate. Copertele: HERO_COVER_BY_SLUG. */
  const heroProjects = useMemo(() => {
    const picked = HERO_SLUGS.map((s) => projects.find((p) => projectSlug(p) === s)).filter((p): p is Project => !!p);
    return picked.length ? picked : projects;
  }, [projects]);
  const contactSlotRef = useRef<HTMLDivElement>(null);
  const contactNear = useNearViewport(contactSlotRef, 1000, true);
  const { language, t } = useLanguage();
  const canonical = canonicalUrl('/', language);
  const structuredData = getStructuredData(language);

  /* UN SINGUR prag pentru toată secțiunea „proiect nou" (înainte erau două,
     unul pe titlu și unul pe CTA, la praguri diferite ⇒ piesele se aprindeau
     fiecare la altă coordonată de scroll, dezordonat). Secțiunea încape
     într-un ecran, deci când 35% din ea e vizibilă tot conținutul e pe cale
     să intre — de acolo pornește cascada, iar ordinea o dau delay-urile. */
  /* titlul și butonul se REIAU la fiecare trecere (cerut: „de câte ori trec,
     mereu efectele prezente”); trigger pe un nod mic (blocul de titlu), nu pe
     toată secțiunea, altfel pornea abia la 35% din ea. */


  return (
    <>
      <Helmet>
        <html lang={language} />
        <title>{t.seo.homeTitle}</title>
        <meta name="description" content={t.seo.homeDescription} />
        <link rel="canonical" href={canonical} />
        {hreflangLinks('/')}

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonical} />
        <meta property="og:title" content={t.seo.homeOgTitle} />
        <meta property="og:description" content={t.seo.homeOgDescription} />
        <meta property="og:image" content={`${SITE_URL}/og-image.jpg`} />

        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content={canonical} />
        <meta property="twitter:title" content={t.seo.homeOgTitle} />
        <meta property="twitter:description" content={t.seo.homeOgDescription} />
        <meta property="twitter:image" content={`${SITE_URL}/og-image.jpg`} />

        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>

      <div className="home">
        {/* 2026-12-15, cerut de Mihaela și Vlad: „la homepage să fie scroll normal, nu cu pagini, și pe telefon și pe desktop”. Secțiunile nu mai
            stau lipite și nu mai urcă una peste alta; arată la fel, dar se derulează obișnuit. Mecanismul vechi (RiseLayer) e păstrat în
            ~/tools/arhiva-noma/homepage-sectiuni-care-urca-2026-12-15 și în skill-ul design-premium (assets/sectiuni-care-urca).
            Notele de mai jos despre „urcă peste” descriu varianta veche; învelișurile au rămas pentru fundaluri și ceața dintre secțiuni. */}
        {/* 2026-10-30, cerut de Vlad după artocea.com: sliderul rămâne lipit sus
            (sticky) și prima secțiune urcă peste el la scroll. Învelișul se
            termină după secțiunea „Ai nevoie de un proiect?", ca sliderul să
            plece odată cu ea și să nu stea lipit sub restul paginii. */}
        <div className="home-hero-scroll">
        <HeroProjectSlider projects={heroProjects} duration={4000} />
        <div className="home-rise">

        {/* 2026-10-30, cerut de Vlad: titlul gooey „Designul tău, / identitatea ta."
            scos de sub slider (arhivă: ~/tools/arhiva-noma/titlu-gooey-home). H1-ul
            ascuns rămâne: pagina nu are alt H1. */}
        <h1 className="sr-only">{t.hero.headline1} {t.hero.headline2}</h1>


        {/* 2026-10-30, cerut de Vlad: linia de sub slider scoasă (secțiunea urcă direct peste poză) */}

        {/* 2026-11-11, cerut: ordinea secțiunilor 2 și 3 schimbată: acum „NOMA Design” e a doua (fundal verde), iar „Ai nevoie de un proiect?” a treia (fundal crem).
            Fundalurile și ceața dintre ele: Home.css (`.home-rise`, `.home-rise > .home-rise-next`).

        2026-11-04, cerut: toate secțiunile vin de jos în sus. Fiecare stă lipită pe loc, iar
            următoarea urcă peste ea, ca secțiunea asta peste slider (RiseLayer.tsx). Înainte,
            „NOMA Design” intra din dreapta (arhivă: ~/tools/arhiva-noma/sidecover-2026-11-04). */}
          <NomaAboutSection />

        <div className="home-rise-next">
              {/* --- PROJECT INQUIRY SECTION (servicii) — layout editorial: titlu
                    colț stânga-sus, desen centrat, CTA colț stânga-jos --- */}
              <section className="project-inquiry" aria-label={t.home.servicesAria}>
                <div className="inquiry-inner">
                  {/* 2026-11-13, cerut: textul „Serviciile noastre”; planul desenat a fost scos (arhivă: ~/tools/arhiva-noma/plan-desenat-servicii-2026-11-13).
                      Eticheta + valoarea pachetelor cu „:” (nu liniuță lungă), ca peste tot în textele de site. */}
                  <RevealCard className="services-copy" onceOnTouch>
                    <p>{rich(t.home.servicesText1, 'sv-hl')}</p>
                    <p>{rich(t.home.servicesText2, 'sv-hl')}</p>
                    <p className="services-copy-lead">{t.home.servicesPackagesLead}</p>
                    {/* 2026-11-21, cerut („tot cum trebuie”, ca la /renovare): fiecare pachet = etichetă cu săgeți de o parte și de alta, apoi descrierea; fără puncte „…” în enumerare */}
                    <ul className="services-list">
                      <li><span className="sv-label">{t.home.servicesPkg1Name}</span><span className="sv-desc">{t.home.servicesPkg1Desc}</span></li>
                      <li><span className="sv-label">{t.home.servicesPkg2Name}</span><span className="sv-desc">{t.home.servicesPkg2Desc}</span></li>
                      <li><span className="sv-label">{t.home.servicesPkg3Name}</span><span className="sv-desc">{t.home.servicesPkg3Desc}</span></li>
                    </ul>
                    <p>{rich(t.home.servicesText3, 'sv-hl')}</p>
                    <p>{rich(t.home.servicesText4, 'sv-hl')}</p>
                  </RevealCard>

                  {/* cuvântul vertical din mijloc (doar ≥1200 px), de jos în sus, ca „Cine suntem noi?” de la secțiunea de deasupra. Decor: aria-hidden. */}
                  <RevealFog className="services-side" aria-hidden="true">{SERVICES_WORD[language] ?? SERVICES_WORD.ro}</RevealFog>

                  {/* 2026-11-18, cerut: secțiunea serviciilor în oglindă față de „Cine suntem noi?”: textul în ramă în stânga, cuvântul vertical în mijloc,
                      o singură poză în dreapta: cea cu planurile (echipa-2; cea cu laptopul, echipa-1, nu se mai folosește aici). Poza din ~/Downloads (IMG_5408.JPG),
                      480/720/960 px, AVIF + WebP (public/servicii/echipa-2-*). Rama ca la cardurile din homepage, nuanța vișinie. */}
                  {/* 2026-12-17, Vlad: „iar avem prea mult pod, dar subiectul nu se vede în întregime”. Poza veche (echipa-2-*) era cadrul întreg al
                      originalului: o treime de perete gol deasupra capetelor. Decupaj nou după subiect (echipa-2b-*, 4:5, din IMG_5408.JPG rotit:
                      x 128, y 1428, 3427 × 4284 px): 12 % aer deasupra capului, oamenii și planurile ocupă lățimea, baza originalului păstrată
                      (picioarele sunt tăiate chiar în fotografie, la pantofi). */}
                  <div className="services-photos">
                    <FallPhoto className="services-photo" right side>
                      <picture>
                        <source type="image/avif" srcSet="/servicii/echipa-2b-480.avif 480w, /servicii/echipa-2b-720.avif 720w, /servicii/echipa-2b-960.avif 960w" sizes="(max-width: 560px) 88vw, (max-width: 699px) 640px, 36vw" />
                        <source type="image/webp" srcSet="/servicii/echipa-2b-480.webp 480w, /servicii/echipa-2b-720.webp 720w, /servicii/echipa-2b-960.webp 960w" sizes="(max-width: 560px) 88vw, (max-width: 699px) 640px, 36vw" />
                        <img src="/servicii/echipa-2b-720.webp" width={720} height={900} alt={t.home.servicesPhoto2Alt} loading="lazy" decoding="async" />
                      </picture>
                    </FallPhoto>
                  </div>

                  {/* 2026-11-18, cerut: butonul din secțiunea serviciilor a fost scos (linkul spre /servicii rămâne în meniu, la „Prețuri”). */}
                </div>
              </section>

          <div className="home-rise-next home-rise-last">
            {/* --- CONTACT SECTION --- */}
            {/* până se încarcă: o cutie goală de înălțimea formularului, ca pagina
                să nu-și schimbe lungimea (Home.css, .home-contact-slot) */}
              <div ref={contactSlotRef} className="home-contact-slot">
                {contactNear && (
                  <Suspense fallback={null}>
                    <HomeContactForm />
                  </Suspense>
                )}
              </div>

            {/* 2026-11-04, cerut: și footerul urcă peste ultima secțiune, doar pe homepage */}
            <div className="home-rise-next">
              <Footer />
            </div>
          </div>
        </div>
        </div>
        </div>
      </div>
    </>
  );
};

export default Home;
