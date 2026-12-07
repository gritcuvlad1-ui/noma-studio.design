import type { Language } from '../i18n/types';
import { PACKAGES, packagePrice } from './packages';

/* ═══════════════════════════════════════════════════════════════
   ARTICOLE DE BLOG — conținut REAL, cu pagină proprie.

   De ce un fișier de date și nu i18n: un articol are corp lung și
   structurat (titluri, liste, note), nu șiruri scurte de interfață.
   `i18n/types.ts` ar cere fiecare cheie în TOATE cele trei limbi, deci
   n-ai putea publica un articol până nu-l traduci integral. Aici
   traducerile sunt OPȚIONALE: articolul apare doar în limbile în care
   chiar există, iar restul nu primesc nici link, nici pagină, nici
   intrare în sitemap (nimic gol trimis la indexare).

   Corpul e STRUCTURAT (blocuri tipizate), nu HTML într-un șir de text:
   se randează cu elemente semantice reale, fără `dangerouslySetInnerHTML`.

   ⚠️ La adăugarea unui articol nou se modifică ȘI:
   • `vite.config.ts`  → PRERENDERED_ROUTES (pregenerarea HTML-ului)
   • `public/sitemap.xml` → adresa articolului
   Altfel articolul există în browser, dar nu ajunge la Google.
═══════════════════════════════════════════════════════════════ */

export type BlogBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'note'; text: string };

export type BlogTranslation = {
  title: string;
  /** doar pentru <title> din <head>, când `title` + sufixul „| NOMA Design" depășește ~65 de caractere */
  seoTitle?: string;
  /** meta description + rezumatul din listă (o singură sursă, fără dublură) */
  excerpt: string;
  readingTime: string;
  body: BlogBlock[];
};

export type BlogPost = {
  slug: string;
  /** ISO — pentru <time dateTime> și pentru schema BlogPosting */
  date: string;
  /** ISO, ultima actualizare reală a textului (schema dateModified) */
  updated?: string;
  /** afișat în listă/articol, per limbă */
  dateLabel: Partial<Record<Language, string>>;
  translations: Partial<Record<Language, BlogTranslation>>;
};

/* titlul cu prețul și lista pachetului vin din data/packages.ts, aceeași sursă ca /servicii */
const packageSection = (l: Language, id: string, intro: string, outro: string): BlogBlock[] => {
  const p = PACKAGES.find((x) => x.id === id)!;
  return [
    { type: 'h2', text: `${p.name}: ${packagePrice(p, l)}` },
    { type: 'p', text: intro },
    { type: 'ul', items: p.features[l] },
    { type: 'p', text: outro },
  ];
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'cat-costa-un-proiect-de-design-interior',
    date: '2026-08-25',
    updated: '2026-11-25',
    dateLabel: { ro: '25 august 2026', ru: '25 августа 2026', en: '25 August 2026' },
    translations: {
      ro: {
        title: 'Cât costă un proiect de design interior la NOMA Design',
        seoTitle: 'Cât costă un proiect de design interior',
        excerpt:
          'Cele șase pachete NOMA, de la 10€/m² la 45€/m², plus renovare: ce conține fiecare, prin ce diferă și cum alegi fără să plătești ce nu îți trebuie.',
        readingTime: '5 min',
        body: [
          {
            type: 'p',
            text: 'Prima întrebare pe care o primim aproape de fiecare dată este „cât costă". Răspunsul scurt: la NOMA Design, [un proiect de design interior](/servicii) pornește de la 10€/m² și ajunge la 45€/m², în funcție de pachetul ales. Dacă vrei și renovarea cu noi, ea costă de la 10€/m² în plus. Răspunsul lung, cel care chiar te ajută să decizi, e mai jos.',
          },
          {
            type: 'h2',
            text: 'De ce prețul se calculează pe metru pătrat',
          },
          {
            type: 'p',
            text: 'Un proiect de design interior nu e un produs de raft, cu preț fix. Munca depinde direct de cât spațiu are de acoperit: un apartament cu o cameră și unul cu patru camere cer același tip de documentație, dar în volume complet diferite. Fiecare încăpere în plus înseamnă alt releveu, alt plan de mobilare, alte desfășurate, alte randări.',
          },
          {
            type: 'p',
            text: 'De aceea prețul se exprimă pe metru pătrat. E singurul mod în care doi clienți cu locuințe diferite plătesc proporțional cu munca reală depusă pentru fiecare, nu o sumă rotundă gândită „la mijloc". În practică, asta îți dă și un instrument bun de estimare: știi suprafața, știi pachetul, ai deja ordinul de mărime al bugetului înainte să ne scrii.',
          },
          ...packageSection('ro', 'basic-1', 'Pachetul de intrare. Completezi singur un check-list cu ce îți dorești, iar noi lucrăm pe baza lui. Include:', 'Randările se fac într-o singură rundă. Basic I e potrivit dacă știi deja destul de clar ce vrei și ai nevoie de o imagine a spațiului, fără documentație de execuție.'),
          ...packageSection('ro', 'basic-2', 'Pornește tot de la check-listul completat de tine, dar adaugă albumul tehnic. Include:', 'Albumul tehnic e documentul după care lucrează echipa de execuție. Dacă urmează renovarea și ai deja ideile clare, diferența dintre Basic I și Basic II e tocmai el.'),
          ...packageSection('ro', 'basic-3', 'De aici discutăm direct: în locul check-listului ai două convorbiri live. Include:', 'Apar și modificările: câte o rundă la amplasarea mobilierului și la randări. Poți spune „aici vreau altfel” după ce vezi propunerea.'),
          ...packageSection('ro', 'intermediate', 'Pentru cine vrea să compare soluții și să ne poată scrie sau suna în orice zi. Include:', 'Două variante de amplasare înseamnă că vezi spațiul gândit în două feluri. Turul virtual 360° te lasă să privești camera din toate părțile, nu doar din unghiul unei randări.'),
          ...packageSection('ro', 'advanced', 'Pachetul cu cea mai multă consultanță. Include:', 'Convorbirile nu mai sunt numărate, randările au două runde de modificări, iar soluțiile le căutăm împreună, în sesiuni de brainstorming.'),
          ...packageSection('ro', 'full', 'Proiectul și renovarea, împreună. Alegi un pachet de proiectare, iar la prețul lui se adaugă renovarea. Include:', 'Un exemplu: Intermediate costă 30€/m², iar cu renovarea ajungi la un preț de la 40€/m². Full se execută cu echipa noastră de meșteri. Cum decurge lucrarea găsești pe pagina [Renovare](/renovare).'),
          {
            type: 'h2',
            text: 'Design exterior: de ce nu are preț afișat',
          },
          {
            type: 'p',
            text: 'Pentru design exterior nu afișăm un preț fix, iar asta nu e o formă de a evita răspunsul. Proiectele de exterior variază mult prea mult ca să fie încadrate onest într-un tarif unic pe metru pătrat: o fațadă, o curte și o zonă de relaxare complet amenajată sunt lucrări de complexități diferite. Oferta se face individual, după ce vedem despre ce e vorba.',
          },
          {
            type: 'h2',
            text: 'Dacă nu ai nevoie de un proiect întreg',
          },
          {
            type: 'p',
            text: 'Nu orice situație cere un proiect complet. Uneori ai nevoie doar de un răspuns competent la două-trei întrebări: ce culoare merge pe peretele acela, cum reorganizezi o cameră care nu funcționează, dacă merită să muți un perete. Pentru astfel de cazuri există [consultația de design](/servicii), într-unul din trei formate: online prin video, la studio cu mostrele pe masă, sau direct pe șantier.',
          },
          {
            type: 'p',
            text: 'E o variantă mult mai rezonabilă decât un proiect complet de care nu ai nevoie, și de multe ori e suficientă.',
          },
          {
            type: 'h2',
            text: 'Cum alegi între ele',
          },
          {
            type: 'p',
            text: 'Întrebarea utilă e „cât din drum vreau să merg singur”. Basic I și Basic II pornesc de la check-listul tău. Basic III adaugă discuțiile live și o rundă de modificări. Intermediate aduce două variante și turul virtual, Advanced nu mai limitează convorbirile, iar Full preia și renovarea.',
          },
          {
            type: 'p',
            text: 'Dacă ești între două variante, ia în calcul un lucru: diferența de preț dintre pachete se măsoară în euro pe metru pătrat, iar costul unei greșeli de execuție se măsoară în refăcut. Pe un apartament obișnuit, saltul de la un pachet la altul e adesea mai mic decât o singură lucrare reluată.',
          },
          {
            type: 'note',
            text: 'Prețurile din acest articol au fost actualizate pe 25 noiembrie 2026. Pentru o estimare exactă pe suprafața ta, scrie-ne și răspundem cu un calcul concret, nu cu un interval.',
          },
        ],
      },
      ru: {
        title: 'Сколько стоит дизайн-проект интерьера в NOMA Design',
        seoTitle: 'Сколько стоит дизайн-проект интерьера в Кишинёве',
        excerpt:
          'Шесть пакетов NOMA, от 10€/м² до 45€/м², плюс ремонт: что входит в каждый, чем они отличаются и как выбрать, не переплачивая за лишнее.',
        readingTime: '5 мин',
        body: [
          {
            type: 'p',
            text: 'Первый вопрос, который нам задают почти всегда: «сколько это стоит». Короткий ответ: в NOMA Design [дизайн-проект интерьера](/servicii) стоит от 10€/м² до 45€/м², в зависимости от выбранного пакета. Если вы хотите доверить нам и ремонт, он стоит дополнительно от 10€/м². Длинный ответ, который действительно помогает решить, ниже.',
          },
          { type: 'h2', text: 'Почему цена считается за квадратный метр' },
          {
            type: 'p',
            text: 'Дизайн-проект интерьера не товар с полки с фиксированной ценой. Объём работы напрямую зависит от площади: однокомнатная квартира и квартира с четырьмя комнатами требуют одной и той же документации, но в совершенно разном объёме. Каждая дополнительная комната означает новые обмеры, новый план расстановки мебели, новые развёртки стен и новые визуализации.',
          },
          {
            type: 'p',
            text: 'Поэтому цена указывается за квадратный метр. Только так два клиента с разными квартирами платят пропорционально реальной работе над каждым проектом, а не круглую сумму «где-то посередине». На практике это ещё и удобный способ оценки: вы знаете площадь и пакет, значит, представляете порядок бюджета ещё до того, как нам напишете.',
          },
          ...packageSection('ru', 'basic-1', 'Начальный пакет. Вы сами заполняете чек-лист с пожеланиями, а мы работаем на его основе. В него входят:', 'Визуализации делаются в один раунд. Basic I подходит, если вы уже довольно чётко знаете, чего хотите, и вам нужно увидеть пространство, без рабочей документации.'),
          ...packageSection('ru', 'basic-2', 'Здесь тоже всё начинается с вашего чек-листа, но добавляется технический альбом. В него входят:', 'Технический альбом — документ, по которому работает бригада. Если впереди ремонт, а идеи уже ясны, именно он отличает Basic II от Basic I.'),
          ...packageSection('ru', 'basic-3', 'Здесь мы общаемся напрямую: вместо чек-листа у вас две живые консультации. В него входят:', 'Появляются и правки: по одному раунду на расстановку мебели и на визуализации. Увидев предложение, вы можете сказать «здесь хочу иначе».'),
          ...packageSection('ru', 'intermediate', 'Для тех, кто хочет сравнивать решения и иметь возможность писать или звонить нам в любой день. В него входят:', 'Два варианта расстановки показывают пространство, продуманное по-разному. Виртуальный тур 360° позволяет осмотреть комнату со всех сторон, а не только с ракурса визуализации.'),
          ...packageSection('ru', 'advanced', 'Пакет с самым большим объёмом консультаций. В него входят:', 'Число консультаций не ограничено, у визуализаций два раунда правок, а решения мы ищем вместе, на брейнштормингах.'),
          ...packageSection('ru', 'full', 'Проект и ремонт вместе. Вы выбираете пакет проектирования, и к его цене добавляется ремонт. В него входят:', 'Пример: Intermediate стоит 30€/м², а с ремонтом цена начинается от 40€/м². Full выполняет наша собственная бригада. Как проходит работа, описано на странице [Ремонт](/renovare).'),
          { type: 'h2', text: 'Дизайн экстерьера: почему цена не указана' },
          {
            type: 'p',
            text: 'Для дизайна экстерьера мы не указываем фиксированную цену, и это не попытка уйти от ответа. Проекты экстерьера слишком разные, чтобы честно уложить их в один тариф за квадратный метр: фасад, двор и полностью обустроенная зона отдыха отличаются по сложности. Предложение делаем индивидуально, когда понимаем задачу.',
          },
          { type: 'h2', text: 'Если вам не нужен целый проект' },
          {
            type: 'p',
            text: 'Не каждая ситуация требует полного проекта. Иногда нужен просто грамотный ответ на два-три вопроса: какой цвет подойдёт для этой стены, как переставить комнату, в которой неудобно, стоит ли переносить перегородку. Для таких случаев есть [консультация дизайнера](/servicii) в одном из трёх форматов: онлайн по видео, в студии с образцами на столе или прямо на объекте.',
          },
          {
            type: 'p',
            text: 'Это гораздо разумнее, чем полный проект, который вам не нужен, и часто этого достаточно.',
          },
          { type: 'h2', text: 'Как выбрать пакет' },
          {
            type: 'p',
            text: 'Полезный вопрос: «какую часть пути я хочу пройти сам». Basic I и Basic II начинаются с вашего чек-листа. Basic III добавляет живые консультации и раунд правок. Intermediate даёт два варианта и виртуальный тур, в Advanced консультации не ограничены, а Full берёт на себя и ремонт.',
          },
          {
            type: 'p',
            text: 'Если вы выбираете между двумя вариантами, учтите одно: разница в цене между пакетами измеряется в евро за квадратный метр, а цена ошибки при ремонте измеряется в переделке. В обычной квартире разница между пакетами часто меньше, чем одна переделанная работа.',
          },
          {
            type: 'note',
            text: 'Цены в статье обновлены 25 ноября 2026 года. Для точного расчёта на вашу площадь напишите нам, и мы ответим конкретной суммой, а не диапазоном.',
          },
        ],
      },
      en: {
        title: 'How much does an interior design project cost at NOMA Design',
        seoTitle: 'Interior design project cost in Chisinau',
        excerpt:
          'The six NOMA packages, from €10/m² to €45/m², plus renovation: what each one includes, how they differ and how to choose without paying for extras.',
        readingTime: '5 min',
        body: [
          {
            type: 'p',
            text: 'The first question we get almost every time is “how much does it cost”. The short answer: at NOMA Design [an interior design project](/servicii) costs from €10/m² to €45/m², depending on the package you choose. If you also want us to renovate, that costs from €10/m² extra. The longer answer, the one that actually helps you decide, is below.',
          },
          { type: 'h2', text: 'Why the price is calculated per square metre' },
          {
            type: 'p',
            text: 'An interior design project is not an off-the-shelf product with a fixed price. The work depends directly on how much space it has to cover: a one-room flat and a four-room flat need the same kind of documentation, but in completely different volumes. Every extra room means another survey, another furniture layout, more wall elevations and more renders.',
          },
          {
            type: 'p',
            text: 'That is why the price is set per square metre. It is the only way two clients with different homes each pay in proportion to the real work on their project, instead of a round figure picked “somewhere in the middle”. It also gives you a good estimating tool: you know the area and the package, so you know the rough budget before you even write to us.',
          },
          ...packageSection('en', 'basic-1', 'The entry package. You fill in a checklist with what you want and we work from it. It includes:', 'The renders come in a single round. Basic I suits you if you already know fairly clearly what you want and need to see the space, without construction documents.'),
          ...packageSection('en', 'basic-2', 'It also starts from the checklist you complete, but adds the technical album. It includes:', 'The technical album is the document the builders work from. If renovation comes next and your ideas are already clear, it is exactly what sets Basic II apart from Basic I.'),
          ...packageSection('en', 'basic-3', 'From here on we talk directly: two live conversations replace the checklist. It includes:', 'Changes are included too: one round for the furniture layout and one for the renders. After seeing the proposal you can say “I want this differently”.'),
          ...packageSection('en', 'intermediate', 'For those who want to compare options and be able to write or call us any day of the week. It includes:', 'Two layouts let you see the space thought through in two ways. The 360° virtual tour lets you look around the whole room, not only from the angle of one render.'),
          ...packageSection('en', 'advanced', 'The package with the most consultation. It includes:', 'Conversations are unlimited, the renders have two rounds of changes, and we look for solutions together in brainstorming sessions.'),
          ...packageSection('en', 'full', 'Design and renovation together. You choose a design package and renovation is added to its price. It includes:', 'An example: Intermediate costs €30/m², and with renovation the price starts from €40/m². Full is carried out by our own team of craftsmen. The [Renovation](/renovare) page explains how the work goes.'),
          { type: 'h2', text: 'Exterior design: why there is no listed price' },
          {
            type: 'p',
            text: 'We do not list a fixed price for exterior design, and that is not a way of dodging the question. Exterior projects vary far too much to fit honestly into one rate per square metre: a facade, a courtyard and a fully landscaped relaxation area are jobs of different complexity. We make an individual offer once we see what the project involves.',
          },
          { type: 'h2', text: 'If you do not need a full project' },
          {
            type: 'p',
            text: 'Not every situation needs a complete project. Sometimes you just need a competent answer to two or three questions: which colour works on that wall, how to rearrange a room that does not work, whether it is worth moving a wall. For cases like these there is a [design consultation](/servicii) in one of three formats: online by video, at the studio with samples on the table, or on site.',
          },
          {
            type: 'p',
            text: 'It is a much more sensible option than a full project you do not need, and it is often enough.',
          },
          { type: 'h2', text: 'How to choose between them' },
          {
            type: 'p',
            text: 'The useful question is “how much of the way do I want to go on my own”. Basic I and Basic II start from your checklist. Basic III adds live conversations and a round of changes. Intermediate brings two layouts and the virtual tour, Advanced puts no limit on conversations, and Full also takes care of the renovation.',
          },
          {
            type: 'p',
            text: 'If you are between two options, keep one thing in mind: the price difference between packages is measured in euros per square metre, while the cost of a construction mistake is measured in work redone. On a typical flat, the step from one package to the next is often smaller than a single job done twice.',
          },
          {
            type: 'note',
            text: 'The prices in this article were updated on 25 November 2026. For an exact estimate for your floor area, write to us and we will reply with a concrete figure, not a range.',
          },
        ],
      },
    },
  },
];

/** Articolele disponibile într-o limbă anume (cele fără traducere sunt sărite). */
export function postsFor(language: Language): BlogPost[] {
  return BLOG_POSTS.filter((p) => p.translations[language]);
}

export function postBySlug(slug: string | undefined): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
