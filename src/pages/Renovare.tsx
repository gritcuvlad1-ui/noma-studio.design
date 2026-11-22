import { Head as Helmet } from 'vite-react-ssg';
import { useLanguage } from '../i18n/LanguageContext';
import { canonicalUrl, hreflangLinks, organizationSchema, breadcrumbSchema } from '../utils/seo';
import SectionHeader from '../components/SectionHeader';
import RenovareClips from '../components/RenovareClips';
import './Renovare.css';

const Renovare = () => {
  const { t, language } = useLanguage();
  const canonical = canonicalUrl('/renovare', language);

  return (
    <div className="renovare">
      <Helmet>
        <html lang={language} />
        <title>{t.seo.renovareTitle}</title>
        <meta name="description" content={t.seo.renovareDescription} />
        <link rel="canonical" href={canonical} />
        {hreflangLinks('/renovare')}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={t.seo.renovareOgTitle} />
        <meta property="og:description" content={t.seo.renovareOgDescription} />
        <meta property="og:url" content={canonical} />
        <meta property="og:image" content="https://noma.md/og-image.jpg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content={canonical} />
        <meta name="twitter:title" content={t.seo.renovareOgTitle} />
        <meta name="twitter:description" content={t.seo.renovareOgDescription} />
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
                name: t.seo.renovareOgTitle,
                description: t.seo.renovareDescription,
                breadcrumb: breadcrumbSchema(language, t.nav.home, [{ name: t.nav.servicesRenovation, path: '/renovare' }]),
              },
            ],
          })}
        </script>
      </Helmet>

      <section className="renovare-hero">
        <div className="container">
          <SectionHeader as="h1" title={t.renovare.pageTitle} className="portfolio-header" cssIntro />
        </div>
      </section>

      {/* 2026-11-18, cerut: primele 2 secțiuni schimbate cu locul: întâi „Control riguros…” cu clipul, apoi „Echipă proprie…” cu pozele înainte / după */}
      <RenovareClips />



    </div>
  );
};

export default Renovare;
