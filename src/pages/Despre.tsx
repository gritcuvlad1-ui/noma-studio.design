import { useEffect, useRef } from 'react';
import { Head as Helmet } from 'vite-react-ssg';
import { useLanguage } from '../i18n/LanguageContext';
import { canonicalUrl, hreflangLinks, SITE_URL, organizationSchema, breadcrumbSchema } from '../utils/seo';
import { rich } from '../utils/rich';
import './BlogPost.css';
import './Despre.css';

/* Pagina „Despre noi” (2026-11-04, cerut de Vlad). Versiunea veche (neconectată la nicio rută)
   avea cifre inventate (fondată în 2014, 200+ proiecte, premii) și o poză de stoc: scoase.
   Aici stau DOAR faptele deja publicate în public/llms.txt și în schema Organization.
   Alte detalii (anul înființării, cifre, poze ale echipei) le decid Nicu și Mihaela. Folosește
   stilul articolelor (`post-*`, BlogPost.css), ca pagina să semene cu restul site-ului. */
/* 2026-11-19, cerut: textul lui Vlad („Despre NOMA”, 5 secțiuni) înlocuiește textul scurt de dinainte (aceleași subiecte, fără dubluri). */
type Section = { h: string; ps: string[]; list?: { label: string; text: string }[] };
type Copy = {
  seoTitle: string; seoDescription: string; title: string; leadTitle: string; lead: string[];
  sections: Section[];
};

const COPY: Record<'ro' | 'ru' | 'en', Copy> = {
  ro: {
    seoTitle: 'Despre noi | NOMA Design | Design interior Chișinău',
    seoDescription: 'NOMA Design, birou de proiectare din Chișinău condus de Mihaela și Nicolae Bortă: design interior rezidențial și comercial, design exterior, renovare la cheie.',
    title: 'Despre NOMA Design',
    leadTitle: 'Biroul nostru', /* 2026-12-18, Vlad: „aici tot trebuie un titlu pentru secțiune”; formularea e propunerea mea, de confirmat */
    lead: [
      'Suntem NOMA Design, un *birou de proiectare din Chișinău*, fondat în urmă cu mai bine de trei ani. Ne desfășurăm activitatea într-un sediu generos de *450 m²*, proiectat și amenajat integral de noi, reprezentativ pentru stilul și viziunea NOMA, unde activăm alături de o echipă numeroasă de specialiști în domeniul designului și proiectării.',
      'Realizăm proiecte de design *interior și exterior* pentru spații *rezidențiale și comerciale*, atât în Republica Moldova, cât și peste hotarele țării.',
    ],
    sections: [
      { h: 'Cine suntem', ps: ['Suntem *Mihaela și Nicolae Bortă*, soț și soție, designeri de interior și fondatorii biroului NOMA. Împărtășim *aceeași viziune profesională* și coordonăm împreună o echipă de specialiști cu studii universitare în domeniu.'] },
      { h: 'Povestea noastră', ps: [
        'Parcursul nostru în domeniul designului a început cu *aproximativ zece ani* în urmă, când, încă de la o vârstă fragedă, am ales să ne dezvoltăm profesional în această direcție.',
        'Am parcurs mai multe etape de formare, de la studiile inițiale până la absolvirea studiilor universitare de licență în domeniu, la Chișinău. Ne-am completat pregătirea profesională prin studii la școli de specialitate din *București, Moscova și Copenhaga*, aprofundându-ne cunoștințele și tehnicile de proiectare.',
        'Am fondat NOMA din dorința de a transforma viziunea noastră comună asupra designului într-un *brand* care ne reprezintă atât profesional, cât și personal.',
        'Fiind două persoane cu o gândire analitică și logică, punem un accent deosebit pe *optimizarea spațiului*, organizarea funcțională a încăperilor și precizia soluțiilor tehnice. Dezvoltăm fiecare proiect ținând cont de particularitățile constructive ale spațiului, ergonomie, compatibilitatea materialelor și *posibilitățile reale de implementare*.',
      ] },
      { h: 'Ce servicii oferim', ps: ['Ne desfășurăm activitatea în mai multe direcții de proiectare:'], list: [
        { label: 'Design interior rezidențial', text: 'apartamente, case individuale, penthouse-uri și townhouse-uri.' },
        { label: 'Design interior comercial', text: 'birouri, magazine, showroom-uri, restaurante, cafenele și alte spații comerciale.' },
        { label: 'Design exterior', text: 'fațade, terase, curți, parcări și amenajări teritoriale.' },
        { label: 'Implementarea proiectelor', text: 'coordonarea și executarea lucrărilor de renovare la cheie, cu propria echipă de meșteri.' },
      ] },
    ],
  },
  ru: {
    seoTitle: 'О нас | NOMA Design | Дизайн интерьера в Кишинёве',
    seoDescription: 'NOMA Design, проектное бюро в Кишинёве под руководством Михаэлы и Николае Бортэ: дизайн интерьера и экстерьера, жилые и коммерческие объекты, ремонт под ключ.',
    title: 'О NOMA Design',
    leadTitle: 'Наше бюро',
    lead: [
      'Мы NOMA Design, *проектное бюро из Кишинёва*, основанное более трёх лет назад. Мы работаем в просторном офисе площадью *450 м²*, который полностью спроектировали и обустроили сами: он отражает стиль и видение NOMA. Здесь мы работаем вместе с большой командой специалистов в области дизайна и проектирования.',
      'Мы создаём проекты дизайна *интерьера и экстерьера* для *жилых и коммерческих* помещений как в Республике Молдова, так и за её пределами.',
    ],
    sections: [
      { h: 'Кто мы', ps: ['Мы *Михаэла и Николае Бортэ*, муж и жена, дизайнеры интерьера и основатели бюро NOMA. У нас *общее профессиональное видение*, и вместе мы руководим командой специалистов с высшим профильным образованием.'] },
      { h: 'Наша история', ps: [
        'Наш путь в дизайне начался *около десяти лет* назад, когда ещё в юном возрасте мы решили профессионально развиваться в этом направлении.',
        'Мы прошли несколько этапов обучения, от начального образования до окончания бакалавриата по специальности в Кишинёве. Затем дополнили подготовку обучением в профильных школах *Бухареста, Москвы и Копенгагена*, углубив знания и техники проектирования.',
        'Мы основали NOMA, чтобы превратить наше общее видение дизайна в *бренд*, который представляет нас и профессионально, и лично.',
        'Мы оба мыслим аналитически и логично, поэтому особое внимание уделяем *оптимизации пространства*, функциональной организации помещений и точности технических решений. Каждый проект мы разрабатываем с учётом конструктивных особенностей помещения, эргономики, совместимости материалов и *реальных возможностей реализации*.',
      ] },
      { h: 'Наши услуги', ps: ['Мы работаем в нескольких направлениях проектирования:'], list: [
        { label: 'Дизайн жилых интерьеров', text: 'квартиры, частные дома, пентхаусы и таунхаусы.' },
        { label: 'Дизайн коммерческих интерьеров', text: 'офисы, магазины, шоурумы, рестораны, кафе и другие коммерческие помещения.' },
        { label: 'Дизайн экстерьера', text: 'фасады, террасы, дворы, парковки и благоустройство территории.' },
        { label: 'Реализация проектов', text: 'координация и выполнение ремонта под ключ собственной командой мастеров.' },
      ] },
    ],
  },
  en: {
    seoTitle: 'About us | NOMA Design | Interior Design Chisinau',
    seoDescription: 'NOMA Design is a design studio in Chisinau led by Mihaela and Nicolae Borta: interior and exterior design for homes and commercial spaces, turnkey renovation.',
    title: 'About NOMA Design',
    leadTitle: 'Our studio',
    lead: [
      'We are NOMA Design, a *design studio in Chisinau* founded more than three years ago. We work from a generous *450 m²* office that we designed and fitted out ourselves, a space that reflects the NOMA style and vision, together with a large team of design and planning specialists.',
      'We create *interior and exterior* design projects for *residential and commercial* spaces, both in the Republic of Moldova and abroad.',
    ],
    sections: [
      { h: 'Who we are', ps: ['We are *Mihaela and Nicolae Borta*, husband and wife, interior designers and the founders of NOMA. We share *the same professional vision* and together lead a team of specialists with university degrees in the field.'] },
      { h: 'Our story', ps: [
        'Our path in design began *about ten years ago*, when, at a young age, we chose to build our careers in this field.',
        'We went through several stages of training, from our first studies to a bachelor’s degree in the field in Chisinau. We then added courses at specialist schools in *Bucharest, Moscow and Copenhagen*, deepening our knowledge and design techniques.',
        'We founded NOMA to turn our shared vision of design into a *brand* that represents us both professionally and personally.',
        'As two people with an analytical, logical way of thinking, we pay close attention to *making the most of the space*, the functional layout of the rooms and the precision of technical solutions. Every project takes into account the structure of the space, ergonomics, how materials work together and *what can actually be built*.',
      ] },
      { h: 'Our services', ps: ['We work in several areas of design:'], list: [
        { label: 'Residential interior design', text: 'apartments, detached houses, penthouses and townhouses.' },
        { label: 'Commercial interior design', text: 'offices, shops, showrooms, restaurants, cafés and other commercial spaces.' },
        { label: 'Exterior design', text: 'facades, terraces, courtyards, parking areas and landscaping.' },
        { label: 'Project implementation', text: 'coordination and execution of turnkey renovation work, with our own team of craftsmen.' },
      ] },
    ],
  },
};

/* 2026-12-18, cerut de Vlad cu o captură (davidecarusio.it): „copiați stilul acesta: pozele în stânga și scrisul în dreapta, fără rămcuță la
   informație, pozele puse după context, cu parallax fin și smooth”. Fiecare capitol e un rând: poza în stânga, textul în dreapta, direct pe
   fundal, cu o linie fină între rânduri. Numerele „01” și etichetele din captură NU s-au copiat (semne generice pe NOMA).
   Pozele (din Downloads-ul lui Vlad, originalele neatinse; variante în public/despre) și de ce stau acolo:
   sediu = clădirea, lângă paragraful despre sediu; poveste = lângă brad, la „Cine suntem”; fondatori = cei doi pe canapea, la „Povestea
   noastră” (schimbate între ele de Vlad pe 2026-12-18, seara; înainte erau invers); santier = pe șantier, la „Ce servicii oferim”. */
const PHOTOS: { file: string; h: number; extra?: number; alt: Record<'ro' | 'ru' | 'en', string> }[] = [
  { file: 'sediu', h: 1600, alt: { ro: 'Clădirea în care se află sediul NOMA Design din Chișinău', ru: 'Здание, в котором находится офис NOMA Design в Кишинёве', en: 'The building that houses the NOMA Design office in Chisinau' } },
  { file: 'poveste', h: 1800, alt: { ro: 'Mihaela și Nicolae Bortă', ru: 'Михаэла и Николае Бортэ', en: 'Mihaela and Nicolae Borta' } },
  /* 2026-12-18 (seara), Vlad: la a 3-a secțiune poza nouă din Downloads (a3sectiune.JPG, cei doi în negru în fața bradului). Înainte: `fondatori-*` (pe canapea); fișierele rămân în public/despre. */
  { file: 'poveste-brad', h: 1800, alt: { ro: 'Mihaela și Nicolae Bortă, fondatorii NOMA Design', ru: 'Михаэла и Николае Бортэ, основатели NOMA Design', en: 'Mihaela and Nicolae Borta, founders of NOMA Design' } },
  /* 2026-12-18 (seara), Vlad: la „Ce servicii oferim” poza de pe șantier din Downloads (IMG_1757.JPG, 2:3). Înainte, în aceeași zi: randarea de interior (`interior-*`, fișierele rămân în public/despre); mai înainte: cei doi la masa de lucru. */
  { file: 'santier', h: 1800, alt: { ro: 'Pe șantier: verificarea unei instalații montate pe perete', ru: 'На объекте: проверка установленного на стене оборудования', en: 'On site: checking an installation fitted on the wall' } },
];

/* Parallax fin, doar pe desktop cu mouse (pe telefon nicio poziție nu se mută din cod la derulare: regula proiectului). Poza e cu 14 % mai
   înaltă decât cadrul ei și alunecă în el cât rândul traversează ecranul; valoarea urmărește ținta cu o întârziere mică (lerp), deci nu sare. */
function useParallax(root: React.RefObject<HTMLElement>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px) and (prefers-reduced-motion: no-preference)').matches) return;
    const frames = Array.from(el.querySelectorAll<HTMLElement>('.despre-photo'));
    const cur = frames.map(() => 0.5);
    let raf = 0;
    const tick = () => {
      const vh = window.innerHeight;
      let moving = false;
      frames.forEach((fr, i) => {
        const r = fr.getBoundingClientRect();
        const target = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
        const next = cur[i] + (target - cur[i]) * 0.12;
        if (Math.abs(target - next) > 0.0005) moving = true;
        cur[i] = next;
        const img = fr.querySelector<HTMLElement>('img');
        const extra = Number(fr.dataset.extra) || 0.14; /* cu cât e poza mai înaltă decât cadrul */
        if (img) img.style.transform = `translate3d(0, ${(-next * (extra / (1 + extra)) * 100).toFixed(3)}%, 0)`;
      });
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    frames.forEach((fr, i) => { const r = fr.getBoundingClientRect(); cur[i] = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight + r.height))); });
    kick();
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', kick); window.removeEventListener('resize', kick); };
  }, [root]);
}

function Photo({ i, lang }: { i: number; lang: 'ro' | 'ru' | 'en' }) {
  const p = PHOTOS[i];
  const set = (ext: string) => [480, 800, 1200].map((w) => `/despre/${p.file}-${w}.${ext} ${w}w`).join(', ');
  const sizes = '(max-width: 900px) calc(100vw - 32px), 380px';
  return (
    <div className="despre-photo" data-extra={p.extra} style={p.extra ? ({ '--extra': p.extra } as React.CSSProperties) : undefined}>
      <picture>
        <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
        <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
        <img src={`/despre/${p.file}-800.webp`} alt={p.alt[lang]} width={1200} height={p.h} loading={i === 0 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : undefined} decoding="async" />
      </picture>
    </div>
  );
}

const Despre = () => {
  const { t, language } = useLanguage();
  const lang = language === 'ru' || language === 'en' ? language : 'ro';
  const c = COPY[lang];
  const rowsRef = useRef<HTMLDivElement>(null);
  useParallax(rowsRef);
  const path = '/despre';
  const canonical = canonicalUrl(path, language);
  const og = `${SITE_URL}/og-image.jpg`;

  return (
    <div className="post-page despre-page">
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

      <div className="despre-container">
        {/* 2026-12-04, cerut: butonul „← Acasă” scos („n-are sens”): Acasă e deja în meniu și pe logo */}
        <header className="despre-header">
          <h1 className="post-title">{c.title}</h1>
        </header>

        {/* 2026-12-18: rânduri poză + text în locul cardurilor cu ramă din 2026-12-04 (vezi comentariul de la PHOTOS) */}
        <div className="despre-rows" ref={rowsRef}>
          <section className="despre-row">
            <Photo i={0} lang={lang} />
            <div className="despre-text">
              <h2 className="despre-row-title">{c.leadTitle}</h2>
              {c.lead.map((p) => <p key={p}>{rich(p, 'despre-hl')}</p>)}
            </div>
          </section>
          {c.sections.map((sec, idx) => (
            <section key={sec.h} className={idx === 1 ? 'despre-row despre-row--tall' : 'despre-row'}>{/* idx 1 = „Povestea noastră”, textul cel mai lung */}
              <Photo i={idx + 1} lang={lang} />
              <div className="despre-text">
                <h2 className="despre-row-title">{sec.h}</h2>
                {sec.ps.map((p) => <p key={p}>{rich(p, 'despre-hl')}</p>)}
                {sec.list && (
                  <ul className="despre-list">
                    {sec.list.map((it) => (
                      <li key={it.label}>
                        <span className="despre-label">{it.label}</span>
                        <span className="despre-desc">{it.text.charAt(0).toLocaleUpperCase() + it.text.slice(1)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Despre;
