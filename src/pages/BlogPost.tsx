import { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Head as Helmet } from 'vite-react-ssg';
import { useLanguage, withLang } from '../i18n/LanguageContext';
import { postBySlug, type BlogBlock } from '../data/blogPosts';
import type { Language } from '../i18n/types';
import {
  canonicalUrl,
  SITE_URL,
  ORG_ID,
  organizationSchema,
  breadcrumbSchema,
} from '../utils/seo';
import './BlogPost.css';

const OG_IMAGE = `${SITE_URL}/og-image.jpg`;

/* eticheta de deasupra unui avertisment (`note`) */
const NOTE_LABEL: Record<string, string> = { ro: 'De reținut', ru: 'Важно', en: 'Good to know' };

/* Linkuri interne în text (2026-10-28, regula „fără pagini fără linkuri”):
   în datele articolului se scrie `[textul linkului](/servicii)`; aici devine
   <Link> spre aceeași pagină în limba curentă. Doar adrese interne (/...). */
function inline(text: string, language: Language) {
  const parts = text.split(/(\[[^\]]+\]\(\/[^)\s]*\))/g);
  return parts.map((part, k) => {
    const m = part.match(/^\[([^\]]+)\]\((\/[^)\s]*)\)$/);
    return m ? <Link key={k} to={withLang(m[2], language)}>{m[1]}</Link> : part;
  });
}

function renderBlock(block: BlogBlock, i: number, language: Language) {
  switch (block.type) {
    case 'h2':
      return <h2 key={i} id={block.id}>{block.text}</h2>;
    case 'ul':
      return (
        <ul key={i}>
          {block.items.map((item, j) => (
            <li key={j}>{inline(item, language)}</li>
          ))}
        </ul>
      );
    case 'note':
      return (
        <aside key={i} className="post-note">
          <span className="post-note__label">{NOTE_LABEL[language] ?? NOTE_LABEL.ro}</span>
          <p className="post-note__text">{inline(block.text, language)}</p>
        </aside>
      );
    default:
      return <p key={i}>{inline(block.text, language)}</p>;
  }
}

/* Pasul următor la finalul articolului: cine a citit despre prețuri ajunge la
   servicii și la cerere. */
const NEXT_STEP: Record<'design', Partial<Record<Language, { title: string; text: string; links: [string, string][] }>>> = {
  design: {
    ro: { title: 'Vrei să afli cât te costă proiectul tău?', text: 'Spune-ne suprafața și ce ai în plan, iar noi îți propunem pachetul potrivit.', links: [['Vezi serviciile și prețurile', '/servicii'], ['Cere o ofertă', '/contact']] },
    ru: { title: 'Хотите узнать стоимость своего проекта?', text: 'Напишите площадь и что вы планируете, а мы предложим подходящий пакет.', links: [['Услуги и цены', '/servicii'], ['Запросить предложение', '/contact']] },
    en: { title: 'Want to know what your project would cost?', text: "Tell us the floor area and what you have in mind, and we'll suggest the right package.", links: [['Services and prices', '/servicii'], ['Request a quote', '/contact']] },
  },
};

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  /* ancoră (ex. butonul „Detalii” de pe /servicii → #basic-1): la schimbarea paginii site-ul readuce derularea sus de câteva ori, eșalonat
     (ScrollToTop în App.tsx), deci secțiunea se caută după ce s-au terminat acele resetări */
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const t = window.setTimeout(() => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 96 });
    }, 450);
    return () => window.clearTimeout(t);
  }, [hash, slug]);
  const { t, language } = useLanguage();

  const post = postBySlug(slug);
  const content = post?.translations[language];

  /* Articolul există, dar nu în limba curentă (traducerile sunt opționale —
     vezi nota din data/blogPosts.ts). NU randăm conținut din altă limbă și
     NU lăsăm pagina indexabilă: `noindex` + trimitere înapoi la listă. */
  if (!post || !content) {
    return (
      <div className="post-page">
        <Helmet>
          <html lang={language} />
          <meta name="robots" content="noindex, follow" />
          <title>{t.blog.pageTitle}</title>
        </Helmet>
        <div className="post-container">
          <p className="post-missing">
            <Link to={withLang('/blog', language)}>{t.blog.pageTitle}</Link>
          </p>
        </div>
      </div>
    );
  }

  const canonical = canonicalUrl(`/blog/${post.slug}`, language);
  const dateLabel = post.dateLabel[language] ?? post.date;
  /* Doar limbile în care articolul CHIAR există — `hreflangLinks()` din
     utils/seo emite mereu toate trei, ceea ce aici ar trimite Google spre
     variante inexistente. */
  const availableLangs = Object.keys(post.translations) as Array<typeof language>;

  return (
    <div className="post-page">
      <Helmet>
        <html lang={language} />
        <title>{`${content.seoTitle ?? content.title} | NOMA Design`}</title>
        <meta name="description" content={content.excerpt} />
        <link rel="canonical" href={canonical} />
        {availableLangs.map((lang) => (
          <link
            key={`hl-${lang}`}
            rel="alternate"
            hrefLang={lang}
            href={canonicalUrl(`/blog/${post.slug}`, lang)}
          />
        ))}
        <link
          rel="alternate"
          hrefLang="x-default"
          href={canonicalUrl(`/blog/${post.slug}`, availableLangs[0])}
        />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={content.title} />
        <meta property="og:description" content={content.excerpt} />
        <meta property="og:url" content={canonical} />
        <meta property="og:image" content={OG_IMAGE} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={content.title} />
        <meta name="twitter:description" content={content.excerpt} />
        <meta name="twitter:image" content={OG_IMAGE} />
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': [
              organizationSchema(language),
              {
                '@type': 'BlogPosting',
                '@id': `${canonical}#article`,
                headline: content.title,
                description: content.excerpt,
                datePublished: post.date,
                dateModified: post.updated ?? post.date,
                inLanguage: language,
                author: { '@id': ORG_ID },
                publisher: { '@id': ORG_ID },
                mainEntityOfPage: canonical,
                image: OG_IMAGE,
              },
              {
                '@type': 'WebPage',
                '@id': `${canonical}#webpage`,
                url: canonical,
                name: content.title,
                description: content.excerpt,
                breadcrumb: breadcrumbSchema(language, t.nav.home, [
                  { name: t.blog.pageTitle, path: '/blog' },
                  { name: content.title, path: `/blog/${post.slug}` },
                ]),
              },
            ],
          })}
        </script>
      </Helmet>

      <div className="post-container">
        <nav className="post-back" aria-label={t.blog.pageTitle}>
          <Link to={withLang('/blog', language)}>{t.blog.pageTitle}</Link>
        </nav>

        <article className="post-article">
          <header className="post-header">
            <h1 className="post-title">{content.title}</h1>
            <p className="post-meta">
              <time dateTime={post.date}>{dateLabel}</time>
              <span aria-hidden="true"> · </span>
              <span>{content.readingTime}</span>
            </p>
          </header>

          <div className="post-body">{content.body.map((block, i) => renderBlock(block, i, language))}</div>
        </article>

        {(() => {
          const next = NEXT_STEP.design[language];
          if (!next) return null;
          return (
            <aside className="post-next" aria-labelledby="post-next-title">
              <h2 id="post-next-title" className="post-next__title">{next.title}</h2>
              <p className="post-next__text">{next.text}</p>
              <div className="post-next__links">
                {next.links.map(([label, to], k) => (
                  <Link key={to} to={withLang(to, language)} className={k === 0 ? 'post-next__link post-next__link--main' : 'post-next__link'}>
                    {label}
                  </Link>
                ))}
              </div>
            </aside>
          );
        })()}
      </div>
    </div>
  );
};

export default BlogPost;
