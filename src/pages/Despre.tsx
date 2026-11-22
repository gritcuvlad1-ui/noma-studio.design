import { Link } from 'react-router-dom';
import { Head as Helmet } from 'vite-react-ssg';
import { useLanguage, withLang } from '../i18n/LanguageContext';
import { canonicalUrl, hreflangLinks, SITE_URL, organizationSchema, breadcrumbSchema } from '../utils/seo';
import './BlogPost.css';

/* Pagina „Despre noi” (2026-11-04, cerut de Vlad). Versiunea veche (neconectată la nicio rută)
   avea cifre inventate (fondată în 2014, 200+ proiecte, premii) și o poză de stoc: scoase.
   Aici stau DOAR faptele deja publicate în public/llms.txt și în schema Organization.
   Alte detalii (anul înființării, cifre, poze ale echipei) le decid Nicu și Mihaela. Folosește
   stilul articolelor (`post-*`, BlogPost.css), ca pagina să semene cu restul site-ului. */
/* 2026-11-19, cerut: textul lui Vlad („Despre NOMA”, 5 secțiuni) înlocuiește textul scurt de dinainte (aceleași subiecte, fără dubluri). */
type Section = { h: string; ps: string[]; list?: { label: string; text: string }[] };
type Copy = {
  seoTitle: string; seoDescription: string; title: string; lead: string[];
  sections: Section[];
  ctaServices: string; ctaContact: string;
};

const COPY: Record<'ro' | 'ru' | 'en', Copy> = {
  ro: {
    seoTitle: 'Despre noi | NOMA Design | Design interior Chișinău',
    seoDescription: 'NOMA Design, birou de proiectare din Chișinău condus de Mihaela și Nicolae Bortă: design interior rezidențial și comercial, design exterior, renovare la cheie.',
    title: 'Despre NOMA Design',
    lead: [
      'Suntem NOMA Design, un birou de proiectare din Chișinău, fondat în urmă cu mai bine de trei ani. Ne desfășurăm activitatea într-un sediu generos de 450 m², proiectat și amenajat integral de noi, reprezentativ pentru stilul și viziunea NOMA, unde activăm alături de o echipă numeroasă de specialiști în domeniul designului și proiectării.',
      'Realizăm proiecte de design interior și exterior pentru spații rezidențiale și comerciale, atât în Republica Moldova, cât și peste hotarele țării.',
    ],
    sections: [
      { h: 'Cine suntem', ps: ['Suntem Mihaela și Nicolae Bortă, soț și soție, designeri de interior și fondatorii biroului NOMA. Împărtășim aceeași viziune profesională și coordonăm împreună o echipă de specialiști cu studii universitare în domeniu.'] },
      { h: 'Povestea noastră', ps: [
        'Parcursul nostru în domeniul designului a început cu aproximativ zece ani în urmă, când, încă de la o vârstă fragedă, am ales să ne dezvoltăm profesional în această direcție.',
        'Am parcurs mai multe etape de formare, de la studiile inițiale până la absolvirea studiilor universitare de licență în domeniu, la Chișinău. Ne-am completat pregătirea profesională prin studii la școli de specialitate din București, Moscova și Copenhaga, aprofundându-ne cunoștințele și tehnicile de proiectare.',
        'Am fondat NOMA din dorința de a transforma viziunea noastră comună asupra designului într-un brand care ne reprezintă atât profesional, cât și personal.',
        'Fiind două persoane cu o gândire analitică și logică, punem un accent deosebit pe optimizarea spațiului, organizarea funcțională a încăperilor și precizia soluțiilor tehnice. Dezvoltăm fiecare proiect ținând cont de particularitățile constructive ale spațiului, ergonomie, compatibilitatea materialelor și posibilitățile reale de implementare.',
      ] },
      { h: 'Ce servicii oferim', ps: ['Ne desfășurăm activitatea în mai multe direcții de proiectare:'], list: [
        { label: 'Design interior rezidențial', text: 'apartamente, case individuale, penthouse-uri și townhouse-uri.' },
        { label: 'Design interior comercial', text: 'birouri, magazine, showroom-uri, restaurante, cafenele și alte spații comerciale.' },
        { label: 'Design exterior', text: 'fațade, terase, curți, parcări și amenajări teritoriale.' },
        { label: 'Implementarea proiectelor', text: 'coordonarea și executarea lucrărilor de renovare la cheie, cu propria echipă de meșteri.' },
      ] },
      { h: 'Unde ne găsiți', ps: [
        'Am organizat sediul nostru în zone de lucru, spații de prezentare a proiectelor și zone dedicate întâlnirilor cu beneficiarii.',
        'Prin amenajarea propriului birou, am transpus în realitate stilul nostru de design, principiile de proiectare și standardele de calitate pe care le urmărim în proiectele noastre.',
        'Vă așteptăm în biroul nostru pentru a ne cunoaște echipa, pentru consultații și discuții despre viitoarele proiecte.',
        'Adresa: Șos. Hîncești 104, Chișinău, Republica Moldova.',
        'Program: luni – vineri, 9:00 – 18:00. Telefon: +373 62 167 165. E-mail: office@noma.md.',
      ] },
    ],
    ctaServices: 'Vezi prețurile și serviciile',
    ctaContact: 'Scrie-ne',
  },
  ru: {
    seoTitle: 'О нас | NOMA Design | Дизайн интерьера в Кишинёве',
    seoDescription: 'NOMA Design, проектное бюро в Кишинёве под руководством Михаэлы и Николае Бортэ: дизайн интерьера и экстерьера, жилые и коммерческие объекты, ремонт под ключ.',
    title: 'О NOMA Design',
    lead: [
      'Мы NOMA Design, проектное бюро из Кишинёва, основанное более трёх лет назад. Мы работаем в просторном офисе площадью 450 м², который полностью спроектировали и обустроили сами: он отражает стиль и видение NOMA. Здесь мы работаем вместе с большой командой специалистов в области дизайна и проектирования.',
      'Мы создаём проекты дизайна интерьера и экстерьера для жилых и коммерческих помещений как в Республике Молдова, так и за её пределами.',
    ],
    sections: [
      { h: 'Кто мы', ps: ['Мы Михаэла и Николае Бортэ, муж и жена, дизайнеры интерьера и основатели бюро NOMA. У нас общее профессиональное видение, и вместе мы руководим командой специалистов с высшим профильным образованием.'] },
      { h: 'Наша история', ps: [
        'Наш путь в дизайне начался около десяти лет назад, когда ещё в юном возрасте мы решили профессионально развиваться в этом направлении.',
        'Мы прошли несколько этапов обучения, от начального образования до окончания бакалавриата по специальности в Кишинёве. Затем дополнили подготовку обучением в профильных школах Бухареста, Москвы и Копенгагена, углубив знания и техники проектирования.',
        'Мы основали NOMA, чтобы превратить наше общее видение дизайна в бренд, который представляет нас и профессионально, и лично.',
        'Мы оба мыслим аналитически и логично, поэтому особое внимание уделяем оптимизации пространства, функциональной организации помещений и точности технических решений. Каждый проект мы разрабатываем с учётом конструктивных особенностей помещения, эргономики, совместимости материалов и реальных возможностей реализации.',
      ] },
      { h: 'Наши услуги', ps: ['Мы работаем в нескольких направлениях проектирования:'], list: [
        { label: 'Дизайн жилых интерьеров', text: 'квартиры, частные дома, пентхаусы и таунхаусы.' },
        { label: 'Дизайн коммерческих интерьеров', text: 'офисы, магазины, шоурумы, рестораны, кафе и другие коммерческие помещения.' },
        { label: 'Дизайн экстерьера', text: 'фасады, террасы, дворы, парковки и благоустройство территории.' },
        { label: 'Реализация проектов', text: 'координация и выполнение ремонта под ключ собственной командой мастеров.' },
      ] },
      { h: 'Где нас найти', ps: [
        'Наш офис разделён на рабочие зоны, пространства для презентации проектов и зоны для встреч с клиентами.',
        'Обустраивая собственный офис, мы воплотили в жизнь наш стиль, принципы проектирования и стандарты качества, которых придерживаемся в своих проектах.',
        'Ждём вас в нашем офисе, чтобы познакомиться с командой, провести консультацию и обсудить будущие проекты.',
        'Адрес: Șos. Hîncești 104, Кишинёв, Республика Молдова.',
        'График: пн – пт, 9:00 – 18:00. Телефон: +373 62 167 165. E-mail: office@noma.md.',
      ] },
    ],
    ctaServices: 'Смотреть цены и услуги',
    ctaContact: 'Написать нам',
  },
  en: {
    seoTitle: 'About us | NOMA Design | Interior Design Chisinau',
    seoDescription: 'NOMA Design is a design studio in Chisinau led by Mihaela and Nicolae Borta: interior and exterior design for homes and commercial spaces, turnkey renovation.',
    title: 'About NOMA Design',
    lead: [
      'We are NOMA Design, a design studio in Chisinau founded more than three years ago. We work from a generous 450 m² office that we designed and fitted out ourselves, a space that reflects the NOMA style and vision, together with a large team of design and planning specialists.',
      'We create interior and exterior design projects for residential and commercial spaces, both in the Republic of Moldova and abroad.',
    ],
    sections: [
      { h: 'Who we are', ps: ['We are Mihaela and Nicolae Borta, husband and wife, interior designers and the founders of NOMA. We share the same professional vision and together lead a team of specialists with university degrees in the field.'] },
      { h: 'Our story', ps: [
        'Our path in design began about ten years ago, when, at a young age, we chose to build our careers in this field.',
        'We went through several stages of training, from our first studies to a bachelor’s degree in the field in Chisinau. We then added courses at specialist schools in Bucharest, Moscow and Copenhagen, deepening our knowledge and design techniques.',
        'We founded NOMA to turn our shared vision of design into a brand that represents us both professionally and personally.',
        'As two people with an analytical, logical way of thinking, we pay close attention to making the most of the space, the functional layout of the rooms and the precision of technical solutions. Every project takes into account the structure of the space, ergonomics, how materials work together and what can actually be built.',
      ] },
      { h: 'Our services', ps: ['We work in several areas of design:'], list: [
        { label: 'Residential interior design', text: 'apartments, detached houses, penthouses and townhouses.' },
        { label: 'Commercial interior design', text: 'offices, shops, showrooms, restaurants, cafés and other commercial spaces.' },
        { label: 'Exterior design', text: 'facades, terraces, courtyards, parking areas and landscaping.' },
        { label: 'Project implementation', text: 'coordination and execution of turnkey renovation work, with our own team of craftsmen.' },
      ] },
      { h: 'Where to find us', ps: [
        'Our office is organised into work areas, project presentation spaces and areas for meeting clients.',
        'By fitting out our own office, we put into practice our design style, our planning principles and the quality standards we follow in our projects.',
        'We look forward to welcoming you to our office to meet the team, for consultations and to talk about your future projects.',
        'Address: Șos. Hîncești 104, Chisinau, Republic of Moldova.',
        'Hours: Monday – Friday, 9:00 – 18:00. Phone: +373 62 167 165. Email: office@noma.md.',
      ] },
    ],
    ctaServices: 'See prices and services',
    ctaContact: 'Write to us',
  },
};

const Despre = () => {
  const { t, language } = useLanguage();
  const c = COPY[language === 'ru' || language === 'en' ? language : 'ro'];
  const path = '/despre';
  const canonical = canonicalUrl(path, language);
  const og = `${SITE_URL}/og-image.jpg`;

  return (
    <div className="post-page">
      <Helmet>
        <html lang={language} />
        <title>{c.seoTitle}</title>
        <meta name="description" content={c.seoDescription} />
        <link rel="canonical" href={canonical} />
        {hreflangLinks(path)}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={c.seoTitle} />
        <meta property="og:description" content={c.seoDescription} />
        <meta property="og:url" content={canonical} />
        <meta property="og:image" content={og} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={c.seoTitle} />
        <meta name="twitter:description" content={c.seoDescription} />
        <meta name="twitter:image" content={og} />
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': [
              organizationSchema(language),
              {
                '@type': 'AboutPage',
                '@id': `${canonical}#webpage`,
                url: canonical,
                name: c.title,
                description: c.seoDescription,
                inLanguage: language,
                breadcrumb: breadcrumbSchema(language, t.nav.home, [{ name: c.title, path }]),
              },
            ],
          })}
        </script>
      </Helmet>

      <div className="post-container">
        <nav className="post-back" aria-label={t.nav.home}>
          <Link to={withLang('/', language)}>{t.nav.home}</Link>
        </nav>

        <article className="post-article">
          <header className="post-header">
            <h1 className="post-title">{c.title}</h1>
          </header>
          <div className="post-body">
            {c.lead.map((p) => <p key={p}>{p}</p>)}
            {c.sections.map(s => (
              <section key={s.h}>
                <h2>{s.h}</h2>
                {s.ps.map((p) => <p key={p}>{p}</p>)}
                {s.list && (
                  <ul>
                    {s.list.map((it) => (
                      <li key={it.label}><strong>{it.label}:</strong> {it.text}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
            <p>
              <Link to={withLang('/servicii', language)}>{c.ctaServices}</Link>
              {' · '}
              <Link to={withLang('/contact', language)}>{c.ctaContact}</Link>
            </p>
          </div>
        </article>
      </div>
    </div>
  );
};

export default Despre;
