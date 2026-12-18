import { Link } from 'react-router-dom';
import { Head as Helmet } from 'vite-react-ssg';
import { useLanguage, withLang } from '../i18n/LanguageContext';
import { LEGAL_CONTENT, type LegalBlock, type LegalKind } from '../data/legalContent';
import type { Language } from '../i18n/types';
import {
  canonicalUrl,
  hreflangLinks,
  SITE_URL,
  organizationSchema,
  breadcrumbSchema,
} from '../utils/seo';
import FaqItem from '../components/FaqItem';
import './BlogPost.css';

/* Pagină legală (/privacy, /cookies, /terms, /intrebari-frecvente). Refolosește EXACT stilul articolelor de
   blog (clasele `post-*` din BlogPost.css: aceeași lățime de 720px, aceleași
   fonturi, culori și nota „de completat" cu margine aurie), ca să arate ca
   restul site-ului. Conținutul vine din src/data/legalContent.ts. */

const OG_IMAGE = `${SITE_URL}/og-image.jpg`;

function renderBlock(block: LegalBlock, i: number, language: Language) {
  switch (block.type) {
    case 'h2':
      return <h2 key={i}>{block.text}</h2>;
    case 'link':
      return (
        <p key={i}>
          {block.plain ? <a href={block.path}>{block.text}</a> : <Link to={withLang(block.path, language)}>{block.text}</Link>}
        </p>
      );
    case 'qa':
      return <FaqItem key={i} question={block.question} answer={block.answer} />;
    case 'h3':
      return <h3 key={i}>{block.text}</h3>;
    case 'table':
      return (
        <div key={i} className="post-table-wrap">
          <table>
            <thead>
              <tr>
                {block.head.map((h, j) => (
                  <th key={j} scope="col">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, j) => (
                    <td key={j}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'ul':
      return (
        <ul key={i}>
          {block.items.map((item, j) => (
            <li key={j}>{item}</li>
          ))}
        </ul>
      );
    case 'note':
      return (
        <p key={i} className="post-note">
          {block.text}
        </p>
      );
    default:
      return <p key={i} className={block.text.includes('\n') ? 'post-lines' : undefined}>{block.text}</p>;
  }
}

/* Întrebări frecvente în stilul NOMA (2026-12-07, cerut): aceeași rețetă ca pagina „Despre noi” (Despre.css): fiecare grup într-un card cu
   rama albă + măslinie, titlul cardului în Nunito verde, textul Jost fin cu majuscule, centrat. Grupurile se fac din blocurile `h2` + `qa`
   ale conținutului; linkul de la final devine buton, ca butoanele de pe „Despre noi”. Stilurile: FaqItem.css. */
type FaqGroup = { title: string; items: Extract<LegalBlock, { type: 'qa' }>[] };
function faqGroups(body: LegalBlock[]) {
  const groups: FaqGroup[] = [];
  const links: Extract<LegalBlock, { type: 'link' }>[] = [];
  for (const b of body) {
    if (b.type === 'h2') groups.push({ title: b.text, items: [] });
    else if (b.type === 'qa' && groups.length) groups[groups.length - 1].items.push(b);
    else if (b.type === 'link') links.push(b);
  }
  return { groups, links };
}

const LegalPage = ({ kind }: { kind: LegalKind }) => {
  const { t, language } = useLanguage();
  const c = LEGAL_CONTENT[kind][language] ?? LEGAL_CONTENT[kind].ro;
  const isFaq = kind === 'intrebari-frecvente';
  const faq = isFaq ? faqGroups(c.body) : null;
  const path = `/${kind}`;
  const canonical = canonicalUrl(path, language);

  return (
    <div className={`post-page${isFaq ? ' faq-page' : ''}${kind === 'dictionar' ? ' dict-page' : ''}`}>
      <Helmet>
        <html lang={language} />
        <title>{c.seoTitle}</title>
        <meta name="description" content={c.seoDescription} />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={canonical} />
        {hreflangLinks(path)}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={c.seoTitle} />
        <meta property="og:description" content={c.seoDescription} />
        <meta property="og:url" content={canonical} />
        <meta property="og:image" content={OG_IMAGE} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content={canonical} />
        <meta name="twitter:title" content={c.seoTitle} />
        <meta name="twitter:description" content={c.seoDescription} />
        <meta name="twitter:image" content={OG_IMAGE} />
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': [
              organizationSchema(language),
              {
                '@type': 'WebPage',
                '@id': `${canonical}#webpage`,
                url: canonical,
                name: c.title,
                description: c.seoDescription,
                inLanguage: language,
                dateModified: c.updatedIso,
                breadcrumb: breadcrumbSchema(language, t.nav.home, [{ name: c.title, path }]),
              },
              ...(c.jsonLd ?? []),
            ],
          })}
        </script>
      </Helmet>

      <div className="post-container">
        {/* 2026-12-18, Vlad: pe /dictionar linkul „← Acasă” se scoate (pagina e în navbar, nu e pagină de detaliu) */}
        {kind !== 'dictionar' && (
          <nav className="post-back" aria-label={t.nav.home}>
            <Link to={withLang('/', language)}>{t.nav.home}</Link>
          </nav>
        )}

        {faq ? (
          <>
            <header className="faq-header">
              <h1 className="post-title">{c.title}</h1>
              <p className="post-meta">
                {c.updatedPrefix}: <time dateTime={c.updatedIso}>{c.updatedLabel}</time>
              </p>
            </header>

            <div className="faq-cards" lang={c.bodyLang}>
              {faq.groups.map((g) => (
                <section key={g.title} className="faq-card">
                  <h2 className="faq-card-title">{g.title}</h2>
                  {g.items.map((it) => (
                    <FaqItem key={it.question} question={it.question} answer={it.answer} />
                  ))}
                </section>
              ))}
            </div>

            {faq.links.length > 0 && (
              <div className="faq-actions">
                {faq.links.map((l) => (
                  <Link key={l.path} className="faq-btn" to={withLang(l.path, language)}>{l.text}</Link>
                ))}
              </div>
            )}
          </>
        ) : (
          <article className="post-article post-article--sand">
            <header className="post-header">
              <h1 className="post-title">{c.title}</h1>
              <p className="post-meta">
                {c.updatedPrefix}: <time dateTime={c.updatedIso}>{c.updatedLabel}</time>
              </p>
            </header>

            <div className="post-body" lang={c.bodyLang}>{c.body.map((b, i) => renderBlock(b, i, language))}</div>
          </article>
        )}
      </div>
    </div>
  );
};

export default LegalPage;
