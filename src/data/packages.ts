import type { Language } from '../i18n/types';

/* SINGURA sursă a pachetelor (2026-11-25, după notițele NOMA). De aici se fac: cardurile de pe /servicii, schema, lista din
   formulare, întrebările frecvente și „Termeni și condiții”. Ordinea = de la cel mai ieftin la cel mai scump.
   `public/llms.txt` și descrierile SEO din i18n se actualizează separat, de mână. */
export type PackageData = {
  id: string;
  name: string;
  /** €/m²; null = pachetul Full: prețul pachetului ales + RENOVATION_FROM */
  price: number | null;
  from?: boolean;
  features: Record<Language, string[]>;
  /** conținutul pe larg, arătat în panoul „Vezi ce conține acest pachet” de pe /servicii; fără el, panoul arată doar lista `features` */
  details?: Record<Language, PackageDetails>;
};

/** `file` = cale sub public/pachete/, fără lățime și extensie; `caption` gol = poza continuă exemplul de deasupra (atunci `alt` o descrie) */
export type PackageFigure = { file: string; w: number; h: number; caption: string; alt?: string };
export type PackageDetails = {
  // „intro” (paragraful de la începutul panoului) scos la cererea lui Vlad, 2026-12-18
  /** rânduri scurte înaintea listei „Ce include” (doar la Full: prețul și cu ce pachet se alege, fapte care nu apar în altă parte) */
  lead?: string[];
  includesTitle: string;
  sections: { title: string; items: string[]; bullets?: string[]; note?: string; figures?: PackageFigure[]; endNote?: string }[];
  /** bloc de text între puncte și „Ce primiți la final” (la Full: „Ce este important să știți despre implementare”) */
  about?: { title: string; before: string[]; bullets: string[]; after: string[] };
  finalTitle: string;
  final: string[]; // secțiunea „Plata” (65% / 35%) scoasă din panou la cererea lui Vlad, 2026-12-18
};

/* Pozele-exemplu ale pachetului Basic I, scoase din documentul lui Nicolae („Pachetul BASIC I – 10 €/m²”, 2026-12-18): public/pachete/basic-1/. */
const B1 = {
  masuratori: { file: 'basic-1/masuratori', w: 1200, h: 797 },
  releveu: { file: 'basic-1/releveu', w: 1200, h: 846 },
  checklist: { file: 'basic-1/checklist', w: 1200, h: 479 },
  amplasare: { file: 'basic-1/amplasare', w: 1200, h: 853 },
  vizualizari: { file: 'basic-1/vizualizari', w: 1200, h: 1496 },
};
/* Pozele-exemplu proprii pachetului Basic II (documentul „Pachetul BASIC II – 15 €/m²”, 2026-12-18): public/pachete/basic-2/. Restul sunt cele de la Basic I. */
const B2 = {
  replanificare: { file: 'basic-2/replanificare', w: 1200, h: 432 },
  prize: { file: 'basic-2/prize', w: 1200, h: 873 },
  electrice: { file: 'basic-2/electrice', w: 1200, h: 876 },
  sanitare: { file: 'basic-2/sanitare', w: 1200, h: 873 },
};

/* Pozele-exemplu proprii pachetului Intermediate (documentul „Pachetul INTERMEDIATE – 30 €/m²”, 2026-12-18): public/pachete/intermediate/.
   Măsurătorile și checklistul sunt cele de la Basic I. */
const I3 = {
  releveu: { file: 'intermediate/releveu', w: 1200, h: 872 },
  compartimentare: { file: 'intermediate/compartimentare', w: 1200, h: 872 },
  amplasareVariante: { file: 'intermediate/amplasare-variante', w: 1200, h: 431 },
  vizualizari: { file: 'intermediate/vizualizari', w: 1200, h: 1513 },
  prize: { file: 'intermediate/prize', w: 1200, h: 872 },
  electrice: { file: 'intermediate/electrice', w: 1200, h: 876 },
  sanitareTevi: { file: 'intermediate/sanitare-tevi', w: 1200, h: 431 },
  tavanCornise: { file: 'intermediate/tavan-cornise', w: 1200, h: 431 },
  pardoseala: { file: 'intermediate/pardoseala', w: 1200, h: 876 },
  mobilierDimensiuni: { file: 'intermediate/mobilier-dimensiuni', w: 1200, h: 872 },
};

/* Pozele-exemplu proprii pachetului Advanced (documentul „Pachetul ADVANCED – 45 €/m²”, 2026-12-18): public/pachete/advanced/.
   Măsurătorile și checklistul sunt cele de la Basic I. */
const A4 = {
  releveu: { file: 'advanced/releveu', w: 1200, h: 872 },
  compartimentare: { file: 'advanced/compartimentare', w: 1200, h: 872 },
  amplasareVariante: { file: 'advanced/amplasare-variante', w: 1200, h: 431 },
  vizualizari: { file: 'advanced/vizualizari', w: 1200, h: 495 },
  rundeModificari: { file: 'advanced/runde-modificari', w: 1200, h: 2279 },
  tur360: { file: 'advanced/tur-360', w: 1200, h: 703 },
  prize: { file: 'advanced/prize', w: 1200, h: 872 },
  electrice: { file: 'advanced/electrice', w: 1200, h: 875 },
  sanitareTevi: { file: 'advanced/sanitare-tevi', w: 1200, h: 431 },
  tavanCornise: { file: 'advanced/tavan-cornise', w: 1200, h: 431 },
  pardoseala: { file: 'advanced/pardoseala', w: 1200, h: 875 },
  mobilierDimensiuni: { file: 'advanced/mobilier-dimensiuni', w: 1200, h: 872 },
  desfasurate1: { file: 'advanced/desfasurate-1', w: 1200, h: 876 },
  desfasurate2: { file: 'advanced/desfasurate-2', w: 1200, h: 1322 },
};

/** articolul de blog care explică fiecare pachet; `#id-ul pachetului` duce la secțiunea lui (butonul „Detalii” de pe /servicii).
    Stă aici, nu în blogPosts.ts, ca pagina de prețuri să nu încarce tot textul articolelor. */
export const PACKAGES_POST_SLUG = 'cat-costa-un-proiect-de-design-interior';

/** Full: renovarea costă ÎN PLUS față de prețul pachetului ales, €/m² (clarificat de Vlad 2026-11-25) */
export const RENOVATION_FROM = 10;

/* 2026-12-18, cerut de Vlad: la toate pachetele în afară de Full, primul punct e „Măsurători pe șantier”; pe carduri scrie „Vizualizări 3D”, nu „Randări 3D”. */
export const PACKAGES: PackageData[] = [
  {
    id: 'basic-1', name: 'Basic I', price: 10, from: true,
    features: {
      ro: ['Măsurători pe șantier', '2 check-listuri completabile', 'Amplasare mobilier', 'Vizualizări 3D'], // 2026-12-18, cerut de Vlad: două check-listuri (mobilier + finisaje), ca în documentul pachetului
      ru: ['Замеры на объекте', '2 чек-листа для заполнения', 'Расстановка мебели', '3D-визуализации'],
      en: ['Site measurements', '2 checklists to complete', 'Furniture layout', '3D renders'],
    },
    /* 2026-12-18: textul din documentul „Pachetul BASIC I – 10 €/m²” (Nicolae), păstrat în română cu două schimbări cerute de Vlad pe 12-18: „spațiu” în loc de „locuință” și „proiectată” în loc de „desenată”; RU și EN sunt traducerea lui. */
    details: {
      ro: {
        includesTitle: 'Ce include',
        sections: [
          { title: 'Măsurători pe șantier', items: ['Ne deplasăm la spațiul dumneavoastră și luăm toate măsurătorile, pe baza cărora realizăm planul încăperilor.'],
            figures: [{ ...B1.masuratori, caption: 'Exemplu: poze din măsurătorile pe șantier, cu cotele notate direct pe pereți.' }, { ...B1.releveu, caption: 'Exemplu: planul releveu, realizat după măsurătorile noastre de pe șantier.' }] },
          { title: 'Două checklisturi de preferințe, completate de dumneavoastră', items: [
              'Checklistul de mobilier: puteți alege fiecare piesă de mobilier dorită în interior, încăpere cu încăpere (de exemplu canapea, masă, scaune, pat, noptiere, dulapuri, rafturi, comode).',
              'Checklistul de finisaje, culori și stil: alegeți stilul spațiului, paleta de culori și finisajele pentru fiecare încăpere: pardoseala (parchet, gresie, mochetă), pereții (vopsea, tapet, panouri decorative), tavanele și iluminatul, ușile, plintele, faianța și gresia din băi, materialele și culorile mobilierului.'],
            note: 'Notă: fiecare opțiune are o poză de exemplu, iar sub fiecare întrebare puteți scrie comentarii. Le completați acasă, împreună cu familia, fără grabă.',
            figures: [{ ...B1.checklist, caption: 'Exemplu: câteva întrebări din checklistul de finisaje.' }] },
          { title: 'Amplasarea mobilierului', items: ['O variantă pentru tot spațiul, strict după checklisturi: nu adăugăm nimic în plus și nu omitem nimic.'],
            figures: [{ ...B1.amplasare, caption: 'Exemplu: planul de amplasare a mobilierului. Fiecare piesă este proiectată la scară, cu dimensiunile ei în milimetri, gândite astfel încât să se încadreze ideal în planimetrie, iar camerele sunt numerotate. Acest plan devine apoi baza proiectării 3D și a lucrului pe șantier.' }] },
          { title: 'Vizualizări 3D', items: ['Realizăm vizualizările 3D ale încăperilor pe baza checklisturilor și a amplasării mobilierului: câte 4–5 vizualizări pentru fiecare cameră, ca să vedeți clar mobilierul, culorile, stilul, finisajele și corpurile de iluminat.'],
            figures: [{ ...B1.vizualizari, caption: 'Exemplu: câteva vizualizări 3D dintr-un proiect realizat de noi.' }] },
        ],
        finalTitle: 'Ce primiți la final',
        final: ['planul de amplasare a mobilierului, cu dimensiunile fixe ale pieselor și ale trecerilor, pentru un circuit corect de mers prin spațiu;', 'vizualizările 3D, câte 4–5 pentru fiecare cameră, din fiecare unghi;', 'proiectul final, într-un PDF.'],
      },
      ru: {
        includesTitle: 'Что входит',
        sections: [
          { title: 'Замеры на объекте', items: ['Мы приезжаем к вам и снимаем все размеры, по которым делаем план помещений.'],
            figures: [{ ...B1.masuratori, caption: 'Пример: фото с замеров на объекте, размеры отмечены прямо на стенах.' }, { ...B1.releveu, caption: 'Пример: обмерный план, выполненный по нашим замерам на объекте.' }] },
          { title: 'Два чек-листа предпочтений, которые заполняете вы', items: [
              'Чек-лист мебели: вы выбираете каждый предмет мебели, комната за комнатой (например, диван, стол, стулья, кровать, тумбочки, шкафы, полки, комоды).',
              'Чек-лист отделки, цветов и стиля: вы выбираете стиль пространства, цветовую палитру и отделку для каждой комнаты: пол (паркет, плитка, ковролин), стены (краска, обои, декоративные панели), потолки и освещение, двери, плинтусы, плитку в ванных, материалы и цвета мебели.'],
            note: 'Примечание: у каждого варианта есть фото-пример, а под каждым вопросом можно оставить комментарий. Вы заполняете их дома, вместе с семьёй, без спешки.',
            figures: [{ ...B1.checklist, caption: 'Пример: несколько вопросов из чек-листа отделки.' }] },
          { title: 'Расстановка мебели', items: ['Один вариант для всего пространства, строго по чек-листам: ничего не добавляем сверх и ничего не упускаем.'],
            figures: [{ ...B1.amplasare, caption: 'Пример: план расстановки мебели. Каждый предмет спроектирован в масштабе, с размерами в миллиметрах, подобранными так, чтобы идеально вписаться в планировку, а комнаты пронумерованы. Этот план затем становится основой 3D-проектирования и работ на объекте.' }] },
          { title: '3D-визуализации', items: ['Мы делаем 3D-визуализации помещений по чек-листам и расстановке мебели: по 4–5 визуализаций на каждую комнату, чтобы вы ясно видели мебель, цвета, стиль, отделку и светильники.'],
            figures: [{ ...B1.vizualizari, caption: 'Пример: несколько 3D-визуализаций из нашего проекта.' }] },
        ],
        finalTitle: 'Что вы получаете в итоге',
        final: ['план расстановки мебели с точными размерами предметов и проходов, для удобного движения по пространству;', '3D-визуализации, по 4–5 на каждую комнату, с каждого ракурса;', 'итоговый проект в одном PDF.'],
      },
      en: {
        includesTitle: 'What it includes',
        sections: [
          { title: 'Site measurements', items: ['We come to your space and take all the measurements, from which we draw the plan of the rooms.'],
            figures: [{ ...B1.masuratori, caption: 'Example: photos from the site measurements, with the dimensions written directly on the walls.' }, { ...B1.releveu, caption: 'Example: the measured survey plan, drawn from our site measurements.' }] },
          { title: 'Two preference checklists, completed by you', items: [
              'The furniture checklist: you choose every piece of furniture you want, room by room (for example sofa, table, chairs, bed, bedside tables, wardrobes, shelves, chests of drawers).',
              'The finishes, colours and style checklist: you choose the style of the space, the colour palette and the finishes for each room: flooring (parquet, tiles, carpet), walls (paint, wallpaper, decorative panels), ceilings and lighting, doors, skirting boards, bathroom tiles, furniture materials and colours.'],
            note: 'Note: every option has an example photo, and you can write comments under each question. You complete them at home, with your family, in your own time.',
            figures: [{ ...B1.checklist, caption: 'Example: a few questions from the finishes checklist.' }] },
          { title: 'Furniture layout', items: ['One option for the whole space, strictly following the checklists: we add nothing extra and leave nothing out.'],
            figures: [{ ...B1.amplasare, caption: 'Example: the furniture layout plan. Every piece is designed to scale, with its dimensions in millimetres, chosen to fit the floor plan, and the rooms are numbered. This plan then becomes the basis for the 3D design and the work on site.' }] },
          { title: '3D renders', items: ['We produce the 3D renders of the rooms from the checklists and the furniture layout: 4–5 renders for each room, so you can clearly see the furniture, colours, style, finishes and light fittings.'],
            figures: [{ ...B1.vizualizari, caption: 'Example: a few 3D renders from one of our projects.' }] },
        ],
        finalTitle: 'What you receive at the end',
        final: ['the furniture layout plan, with fixed dimensions for the pieces and the passages, for a comfortable route through the space;', 'the 3D renders, 4–5 for each room, from every angle;', 'the final project, in one PDF.'],
      },
    },
  },
  {
    id: 'basic-2', name: 'Basic II', price: 15, from: true,
    /* 2026-12-16, cerut de Vlad: la Basic II albumul tehnic nu mai e numit „integral” (rămâne „integral” la Intermediate și Advanced) */
    features: {
      ro: ['Măsurători pe șantier', '2 check-listuri completabile', 'Amplasare mobilier', 'Album tehnic, planurile de bază', 'Vizualizări 3D'],
      ru: ['Замеры на объекте', '2 чек-листа для заполнения', 'Расстановка мебели', 'Технический альбом, основные планы', '3D-визуализации'],
      en: ['Site measurements', '2 checklists to complete', 'Furniture layout', 'Technical album, the basic plans', '3D renders'],
    },
    /* 2026-12-18: textul din documentul „Pachetul BASIC II – 15 €/m²” (Nicolae), cu regulile stabilite de Vlad la Basic I: „spațiu” în loc de
       „locuință”, fără secțiunea „Plata”. RU și EN sunt traducerea lui. */
    details: {
      ro: {
        includesTitle: 'Ce include',
        sections: [
          { title: 'Măsurători pe șantier', items: ['Ne deplasăm la spațiul dumneavoastră și luăm toate măsurătorile, pe baza cărora realizăm planul încăperilor.'],
            figures: [{ ...B1.masuratori, caption: 'Exemplu: poze din măsurătorile pe șantier, cu cotele notate direct pe pereți.' }, { ...B1.releveu, caption: 'Exemplu: planul releveu, realizat după măsurătorile noastre de pe șantier.' }] },
          { title: 'Două checklisturi de preferințe, completate de dumneavoastră', items: [
              'Checklistul de mobilier: puteți alege fiecare piesă de mobilier dorită în interior, încăpere cu încăpere (de exemplu canapea, masă, scaune, pat, noptiere, dulapuri, rafturi, comode).',
              'Checklistul de finisaje, culori și stil: alegeți stilul spațiului, paleta de culori și finisajele pentru fiecare încăpere: pardoseala (parchet, gresie, mochetă), pereții (vopsea, tapet, panouri decorative), tavanele și iluminatul, ușile, plintele, faianța și gresia din băi, materialele și culorile mobilierului.'],
            note: 'Notă: fiecare opțiune are o poză de exemplu, iar sub fiecare întrebare puteți scrie comentarii. Le completați acasă, împreună cu familia, fără grabă.',
            figures: [{ ...B1.checklist, caption: 'Exemplu: câteva întrebări din checklistul de finisaje.' }] },
          { title: 'Replanificare (la necesitate)', items: ['Dacă este nevoie, replanificăm spațiul înainte de amplasarea mobilierului: stabilim pereții care se demolează și pereții noi care se construiesc.'],
            figures: [{ ...B2.replanificare, caption: 'Exemplu: planul de demontare (stânga), cu pereții care se demolează marcați cu roșu, și planul de montare (dreapta), cu pereții noi marcați cu verde, cotele lor și motivul fiecărei lucrări.' }] },
          { title: 'Amplasarea mobilierului', items: ['O variantă pentru tot spațiul, strict după checklisturi: nu adăugăm nimic în plus și nu omitem nimic.'],
            figures: [{ ...B1.amplasare, caption: 'Exemplu: planul de amplasare a mobilierului. Fiecare piesă este proiectată la scară, cu dimensiunile ei în milimetri, gândite astfel încât să se încadreze ideal în planimetrie, iar camerele sunt numerotate. Acest plan devine apoi baza proiectării 3D și a lucrului pe șantier.' }] },
          { title: 'Vizualizări 3D', items: ['Realizăm vizualizările 3D ale încăperilor pe baza checklisturilor și a amplasării mobilierului: câte 4–5 vizualizări pentru fiecare cameră, ca să vedeți clar mobilierul, culorile, stilul, finisajele și corpurile de iluminat.'],
            figures: [{ ...B1.vizualizari, caption: 'Exemplu: câteva vizualizări 3D dintr-un proiect realizat de noi.' }] },
          { title: 'Album tehnic pentru meșteri', items: ['Planurile de bază după care meșterii pot executa lucrările:'],
            bullets: [
              'planul de prize și întrerupătoare (poziția și înălțimea fiecărei prize și a fiecărui întrerupător);',
              'planul de tavan cu corpuri de iluminat (tavanele și poziția corpurilor de iluminat);',
              'planul de fire electrice pe tavan, planul de fire electrice și planul de conexiuni electrice (traseele cablurilor și ce întrerupător aprinde fiecare corp de iluminat);',
              'planul de racorduri apă și canalizare (poziția și înălțimea fiecărui racord);',
              'planul de amplasare a mobilierului cu dimensiuni.'],
            figures: [{ ...B2.prize, caption: 'Exemplu: electricitate.', alt: 'Exemplu de plan de prize și întrerupătoare' }, { ...B2.electrice, caption: '', alt: 'Exemplu de planuri electrice: tavan cu corpuri de iluminat, fire electrice pe tavan, fire electrice, conexiuni electrice' }, { ...B2.sanitare, caption: 'Exemplu: instalații sanitare.', alt: 'Exemplu de plan de racorduri apă și canalizare' }],
            endNote: 'Notă: albumul tehnic din acest pachet nu include desfășuratele pereților, dar este o documentație tehnică destul de complexă, după care meșterii pot lucra.' },
        ],
        finalTitle: 'Ce primiți la final',
        final: ['planul de amplasare a mobilierului, cu dimensiunile fixe ale pieselor și ale trecerilor, pentru un circuit corect de mers prin spațiu;', 'vizualizările 3D, câte 4–5 pentru fiecare cameră, din fiecare unghi;', 'albumul tehnic pentru meșteri;', 'proiectul final, într-un PDF.'],
      },
      ru: {
        includesTitle: 'Что входит',
        sections: [
          { title: 'Замеры на объекте', items: ['Мы приезжаем к вам и снимаем все размеры, по которым делаем план помещений.'],
            figures: [{ ...B1.masuratori, caption: 'Пример: фото с замеров на объекте, размеры отмечены прямо на стенах.' }, { ...B1.releveu, caption: 'Пример: обмерный план, выполненный по нашим замерам на объекте.' }] },
          { title: 'Два чек-листа предпочтений, которые заполняете вы', items: [
              'Чек-лист мебели: вы выбираете каждый предмет мебели, комната за комнатой (например, диван, стол, стулья, кровать, тумбочки, шкафы, полки, комоды).',
              'Чек-лист отделки, цветов и стиля: вы выбираете стиль пространства, цветовую палитру и отделку для каждой комнаты: пол (паркет, плитка, ковролин), стены (краска, обои, декоративные панели), потолки и освещение, двери, плинтусы, плитку в ванных, материалы и цвета мебели.'],
            note: 'Примечание: у каждого варианта есть фото-пример, а под каждым вопросом можно оставить комментарий. Вы заполняете их дома, вместе с семьёй, без спешки.',
            figures: [{ ...B1.checklist, caption: 'Пример: несколько вопросов из чек-листа отделки.' }] },
          { title: 'Перепланировка (при необходимости)', items: ['Если нужно, мы перепланируем пространство до расстановки мебели: определяем, какие стены сносятся и какие новые стены возводятся.'],
            figures: [{ ...B2.replanificare, caption: 'Пример: план демонтажа (слева), где сносимые стены отмечены красным, и план монтажа (справа), где новые стены отмечены зелёным, с их размерами и причиной каждой работы.' }] },
          { title: 'Расстановка мебели', items: ['Один вариант для всего пространства, строго по чек-листам: ничего не добавляем сверх и ничего не упускаем.'],
            figures: [{ ...B1.amplasare, caption: 'Пример: план расстановки мебели. Каждый предмет спроектирован в масштабе, с размерами в миллиметрах, подобранными так, чтобы идеально вписаться в планировку, а комнаты пронумерованы. Этот план затем становится основой 3D-проектирования и работ на объекте.' }] },
          { title: '3D-визуализации', items: ['Мы делаем 3D-визуализации помещений по чек-листам и расстановке мебели: по 4–5 визуализаций на каждую комнату, чтобы вы ясно видели мебель, цвета, стиль, отделку и светильники.'],
            figures: [{ ...B1.vizualizari, caption: 'Пример: несколько 3D-визуализаций из нашего проекта.' }] },
          { title: 'Технический альбом для мастеров', items: ['Основные планы, по которым мастера могут выполнять работы:'],
            bullets: [
              'план розеток и выключателей (положение и высота каждой розетки и каждого выключателя);',
              'план потолка со светильниками (потолки и положение светильников);',
              'план электропроводки на потолке, план электропроводки и план электрических соединений (трассы кабелей и какой выключатель включает каждый светильник);',
              'план выводов воды и канализации (положение и высота каждого вывода);',
              'план расстановки мебели с размерами.'],
            figures: [{ ...B2.prize, caption: 'Пример: электрика.', alt: 'Пример плана розеток и выключателей' }, { ...B2.electrice, caption: '', alt: 'Пример электрических планов: потолок со светильниками, проводка на потолке, проводка, электрические соединения' }, { ...B2.sanitare, caption: 'Пример: сантехника.', alt: 'Пример плана выводов воды и канализации' }],
            endNote: 'Примечание: технический альбом в этом пакете не включает развёртки стен, но это достаточно подробная техническая документация, по которой мастера могут работать.' },
        ],
        finalTitle: 'Что вы получаете в итоге',
        final: ['план расстановки мебели с точными размерами предметов и проходов, для удобного движения по пространству;', '3D-визуализации, по 4–5 на каждую комнату, с каждого ракурса;', 'технический альбом для мастеров;', 'итоговый проект в одном PDF.'],
      },
      en: {
        includesTitle: 'What it includes',
        sections: [
          { title: 'Site measurements', items: ['We come to your space and take all the measurements, from which we draw the plan of the rooms.'],
            figures: [{ ...B1.masuratori, caption: 'Example: photos from the site measurements, with the dimensions written directly on the walls.' }, { ...B1.releveu, caption: 'Example: the measured survey plan, drawn from our site measurements.' }] },
          { title: 'Two preference checklists, completed by you', items: [
              'The furniture checklist: you choose every piece of furniture you want, room by room (for example sofa, table, chairs, bed, bedside tables, wardrobes, shelves, chests of drawers).',
              'The finishes, colours and style checklist: you choose the style of the space, the colour palette and the finishes for each room: flooring (parquet, tiles, carpet), walls (paint, wallpaper, decorative panels), ceilings and lighting, doors, skirting boards, bathroom tiles, furniture materials and colours.'],
            note: 'Note: every option has an example photo, and you can write comments under each question. You complete them at home, with your family, in your own time.',
            figures: [{ ...B1.checklist, caption: 'Example: a few questions from the finishes checklist.' }] },
          { title: 'Replanning (where needed)', items: ['If needed, we replan the space before the furniture layout: we decide which walls are demolished and which new walls are built.'],
            figures: [{ ...B2.replanificare, caption: 'Example: the demolition plan (left), with the walls to be demolished marked in red, and the construction plan (right), with the new walls marked in green, their dimensions and the reason for each job.' }] },
          { title: 'Furniture layout', items: ['One option for the whole space, strictly following the checklists: we add nothing extra and leave nothing out.'],
            figures: [{ ...B1.amplasare, caption: 'Example: the furniture layout plan. Every piece is designed to scale, with its dimensions in millimetres, chosen to fit the floor plan, and the rooms are numbered. This plan then becomes the basis for the 3D design and the work on site.' }] },
          { title: '3D renders', items: ['We produce the 3D renders of the rooms from the checklists and the furniture layout: 4–5 renders for each room, so you can clearly see the furniture, colours, style, finishes and light fittings.'],
            figures: [{ ...B1.vizualizari, caption: 'Example: a few 3D renders from one of our projects.' }] },
          { title: 'Technical album for the builders', items: ['The basic plans the builders can work from:'],
            bullets: [
              'the sockets and switches plan (the position and height of every socket and switch);',
              'the ceiling plan with light fittings (the ceilings and the position of the light fittings);',
              'the ceiling wiring plan, the wiring plan and the electrical connections plan (the cable routes and which switch turns on each light fitting);',
              'the water and drainage connections plan (the position and height of every connection);',
              'the furniture layout plan with dimensions.'],
            figures: [{ ...B2.prize, caption: 'Example: electrics.', alt: 'Example of a sockets and switches plan' }, { ...B2.electrice, caption: '', alt: 'Example of electrical plans: ceiling with light fittings, ceiling wiring, wiring, electrical connections' }, { ...B2.sanitare, caption: 'Example: plumbing.', alt: 'Example of a water and drainage connections plan' }],
            endNote: 'Note: the technical album in this package does not include wall elevations, but it is fairly detailed technical documentation the builders can work from.' },
        ],
        finalTitle: 'What you receive at the end',
        final: ['the furniture layout plan, with fixed dimensions for the pieces and the passages, for a comfortable route through the space;', 'the 3D renders, 4–5 for each room, from every angle;', 'the technical album for the builders;', 'the final project, in one PDF.'],
      },
    },
  },
  /* 2026-12-08, cerut de Vlad: pachetul Basic III (de la 25€/m²) a fost scos. Conținea: 2 convorbiri live, amplasare mobilier + o rundă de
     modificări, album tehnic integral, randări 3D + o rundă de modificări. Scos și din FAQ, blog, descrierile SEO și llms.txt. */
  {
    id: 'intermediate', name: 'Intermediate', price: 30, from: true,
    features: {
      /* 2026-12-18, cerut de Mihaela (Telegram, 16:12): „Disponibilitate în mesaje și apeluri”, „Amplasare mobilier: 2 variante”, „Vizualizări 3D”, fără turul virtual.
         Înainte: „Disponibilitate 7 din 7…”, „…+ o rundă de modificări”, „Vizualizări 3D + o rundă de modificări (3 per cameră)”, „Tur virtual 360°”. */
      ro: ['Măsurători pe șantier', '2 convorbiri live', 'Disponibilitate în mesaje și apeluri', 'Amplasare mobilier: 2 variante', 'Album tehnic integral', 'Vizualizări 3D'],
      ru: ['Замеры на объекте', '2 живые консультации', 'На связи: сообщения и звонки', 'Расстановка мебели: 2 варианта', 'Полный технический альбом', '3D-визуализации'],
      en: ['Site measurements', '2 live conversations', 'Available by message and phone', 'Furniture layout: 2 options', 'Full technical album', '3D renders'],
    },
    /* 2026-12-18: textul din documentul „Pachetul INTERMEDIATE – 30 €/m²” (Nicolae), cu regulile stabilite de Vlad la Basic I: „spațiu” în loc de
       „locuință”, fără secțiunea „Plata”. RU și EN sunt traducerea lui. */
    details: {
      ro: {
        includesTitle: 'Ce include',
        sections: [
          { title: 'Măsurători pe șantier', items: ['Ne deplasăm la spațiul dumneavoastră și luăm toate măsurătorile, pe baza cărora realizăm planul încăperilor.'],
            figures: [{ ...B1.masuratori, caption: 'Exemplu: poze din măsurătorile pe șantier, cu cotele notate direct pe pereți.' }, { ...I3.releveu, caption: 'Exemplu: planul releveu, realizat după măsurătorile noastre de pe șantier.' }] },
          { title: 'Două checklisturi de preferințe, completate de dumneavoastră', items: [
              'Checklistul de mobilier: puteți alege fiecare piesă de mobilier dorită în interior, încăpere cu încăpere (de exemplu canapea, masă, scaune, pat, noptiere, dulapuri, rafturi, comode).',
              'Checklistul de finisaje, culori și stil: alegeți stilul spațiului, paleta de culori și finisajele pentru fiecare încăpere: pardoseala (parchet, gresie, mochetă), pereții (vopsea, tapet, panouri decorative), tavanele și iluminatul, ușile, plintele, faianța și gresia din băi, materialele și culorile mobilierului.'],
            note: 'Notă: fiecare opțiune are o poză de exemplu, iar sub fiecare întrebare puteți scrie comentarii. Le completați acasă, împreună cu familia, fără grabă.',
            figures: [{ ...B1.checklist, caption: 'Exemplu: câteva întrebări din checklistul de finisaje.' }] },
          { title: 'Două convorbiri live cu designerul', items: [
              'Prima convorbire este o consultație cu designerul: analizăm împreună checklisturile completate și fiecare preferință a dumneavoastră. Vă spunem deschis ce se poate realiza în spațiul dumneavoastră și ce nu (pereți, instalații, dimensiuni, buget orientativ), vă dăm sfaturi și vă propunem soluții alternative acolo unde este cazul.',
              'A doua convorbire: vă prezentăm cele două variante de amplasare a mobilierului, explicăm avantajele fiecăreia și stabilim împreună varianta finală.'] },
          { title: 'Replanificare (la necesitate)', items: ['Dacă este nevoie, replanificăm spațiul înainte de amplasarea mobilierului: stabilim pereții care se demolează și pereții noi care se construiesc.'],
            figures: [{ ...I3.compartimentare, caption: 'Exemplu: planul de compartimentare, cu pereții noi din gips-carton, cotele lor și structura fiecărui perete.' }] },
          { title: 'Amplasarea mobilierului: două variante', items: ['Realizăm două variante de amplasare pentru tot spațiul, pe baza checklisturilor și a primei convorbiri. Le discutăm împreună, iar dumneavoastră alegeți varianta cu care mergem mai departe.'],
            figures: [{ ...I3.amplasareVariante, caption: 'Exemplu: două variante de amplasare a mobilierului pentru același etaj. În varianta a doua (dreapta), insula din bucătărie este rotită, cu scaunele spre living, iar canapeaua de colț este întoarsă, cu partea lungă spre bucătărie. Fiecare piesă este proiectată la scară, cu dimensiunile ei în milimetri, gândite astfel încât să se încadreze ideal în planimetrie. Varianta aleasă devine baza proiectării 3D și a lucrului pe șantier.' }] },
          { title: 'Vizualizări 3D', items: ['Realizăm vizualizările 3D ale încăperilor pe baza checklisturilor și a variantei de amplasare alese: câte 4–5 vizualizări pentru fiecare cameră, ca să vedeți clar mobilierul, culorile, stilul, finisajele și corpurile de iluminat.'],
            figures: [{ ...I3.vizualizari, caption: 'Exemplu: câteva vizualizări 3D dintr-un proiect realizat de noi.' }] },
          { title: 'Album tehnic pentru meșteri', items: ['Planurile de bază după care meșterii pot executa lucrările:'],
            bullets: [
              'planul de prize și întrerupătoare (poziția și înălțimea fiecărei prize și a fiecărui întrerupător);',
              'planul de tavan cu corpuri de iluminat (poziția, dimensiunile și tipul corpurilor de iluminat);',
              'planul de tavan cu cabluri electrice, planul de cabluri electrice și planul de conexiuni electrice (traseele cablurilor și ce întrerupător aprinde fiecare corp de iluminat);',
              'planul de racorduri apă și canalizare (poziția și înălțimea fiecărui racord);',
              'planul de spațiu pentru țevi (zonele de tavan fals pentru ventilație și canalizare);',
              'planul de înălțimi tavan (tavanul fals pe zone și cu cât coboară);',
              'planul de cornișe (tipul și poziția cornișelor);',
              'planul de încălzire prin pardoseală (zonele încălzite, termostatul și distribuitorul);',
              'planul de pardoseală (tipul de pardoseală, sensul de montaj și punctul de început);',
              'planul de plinte (tipul plintei și pereții pe care se montează);',
              'planul de covoare (dimensiunile și poziția covoarelor);',
              'planul de amplasare a mobilierului cu dimensiuni.'],
            figures: [
              { ...I3.prize, caption: 'Exemplu: electricitate.', alt: 'Exemplu de plan de prize și întrerupătoare' },
              { ...I3.electrice, caption: '', alt: 'Exemplu de planuri electrice: tavan cu corpuri de iluminat, tavan cu cabluri electrice, cabluri electrice, conexiuni electrice' },
              { ...I3.sanitareTevi, caption: 'Exemplu: instalații sanitare și spațiu pentru țevi.' },
              { ...I3.tavanCornise, caption: 'Exemplu: înălțimi tavan și cornișe.' },
              { ...I3.pardoseala, caption: 'Exemplu: pardoseală, încălzire prin pardoseală, plinte și covoare.' },
              { ...I3.mobilierDimensiuni, caption: 'Exemplu: amplasarea mobilierului cu dimensiuni.' }] },
        ],
        finalTitle: 'Ce primiți la final',
        final: ['două variante de amplasare a mobilierului și planul final, cu dimensiunile fixe ale pieselor și ale trecerilor, pentru un circuit corect de mers prin spațiu;', 'două convorbiri live cu designerul;', 'vizualizările 3D, câte 4–5 pentru fiecare cameră, din fiecare unghi;', 'albumul tehnic pentru meșteri, cu planuri tehnice foarte detaliate;', 'proiectul final, într-un PDF.'],
      },
      ru: {
        includesTitle: 'Что входит',
        sections: [
          { title: 'Замеры на объекте', items: ['Мы приезжаем к вам и снимаем все размеры, по которым делаем план помещений.'],
            figures: [{ ...B1.masuratori, caption: 'Пример: фото с замеров на объекте, размеры отмечены прямо на стенах.' }, { ...I3.releveu, caption: 'Пример: обмерный план, выполненный по нашим замерам на объекте.' }] },
          { title: 'Два чек-листа предпочтений, которые заполняете вы', items: [
              'Чек-лист мебели: вы выбираете каждый предмет мебели, комната за комнатой (например, диван, стол, стулья, кровать, тумбочки, шкафы, полки, комоды).',
              'Чек-лист отделки, цветов и стиля: вы выбираете стиль пространства, цветовую палитру и отделку для каждой комнаты: пол (паркет, плитка, ковролин), стены (краска, обои, декоративные панели), потолки и освещение, двери, плинтусы, плитку в ванных, материалы и цвета мебели.'],
            note: 'Примечание: у каждого варианта есть фото-пример, а под каждым вопросом можно оставить комментарий. Вы заполняете их дома, вместе с семьёй, без спешки.',
            figures: [{ ...B1.checklist, caption: 'Пример: несколько вопросов из чек-листа отделки.' }] },
          { title: 'Две живые консультации с дизайнером', items: [
              'Первая консультация: вместе с дизайнером мы разбираем заполненные чек-листы и каждое ваше пожелание. Честно говорим, что можно сделать в вашем пространстве, а что нет (стены, инженерные сети, размеры, ориентировочный бюджет), даём советы и предлагаем альтернативные решения, где это нужно.',
              'Вторая консультация: мы показываем два варианта расстановки мебели, объясняем плюсы каждого и вместе выбираем окончательный.'] },
          { title: 'Перепланировка (при необходимости)', items: ['Если нужно, мы перепланируем пространство до расстановки мебели: определяем, какие стены сносятся и какие новые стены возводятся.'],
            figures: [{ ...I3.compartimentare, caption: 'Пример: план перегородок с новыми стенами из гипсокартона, их размерами и конструкцией каждой стены.' }] },
          { title: 'Расстановка мебели: два варианта', items: ['Мы делаем два варианта расстановки для всего пространства, по чек-листам и итогам первой консультации. Обсуждаем их вместе, а вы выбираете вариант, с которым идём дальше.'],
            figures: [{ ...I3.amplasareVariante, caption: 'Пример: два варианта расстановки мебели для одного этажа. Во втором варианте (справа) кухонный остров повёрнут, стулья смотрят в сторону гостиной, а угловой диван развёрнут длинной стороной к кухне. Каждый предмет спроектирован в масштабе, с размерами в миллиметрах, подобранными так, чтобы идеально вписаться в планировку. Выбранный вариант становится основой 3D-проектирования и работ на объекте.' }] },
          { title: '3D-визуализации', items: ['Мы делаем 3D-визуализации помещений по чек-листам и выбранному варианту расстановки: по 4–5 визуализаций на каждую комнату, чтобы вы ясно видели мебель, цвета, стиль, отделку и светильники.'],
            figures: [{ ...I3.vizualizari, caption: 'Пример: несколько 3D-визуализаций из нашего проекта.' }] },
          { title: 'Технический альбом для мастеров', items: ['Основные планы, по которым мастера могут выполнять работы:'],
            bullets: [
              'план розеток и выключателей (положение и высота каждой розетки и каждого выключателя);',
              'план потолка со светильниками (положение, размеры и тип светильников);',
              'план электропроводки на потолке, план электропроводки и план электрических соединений (трассы кабелей и какой выключатель включает каждый светильник);',
              'план выводов воды и канализации (положение и высота каждого вывода);',
              'план места для труб (зоны подвесного потолка для вентиляции и канализации);',
              'план высот потолка (подвесной потолок по зонам и на сколько он опускается);',
              'план карнизов (тип и положение карнизов);',
              'план тёплого пола (обогреваемые зоны, термостат и коллектор);',
              'план пола (тип покрытия, направление укладки и точка начала);',
              'план плинтусов (тип плинтуса и стены, на которые он монтируется);',
              'план ковров (размеры и положение ковров);',
              'план расстановки мебели с размерами.'],
            figures: [
              { ...I3.prize, caption: 'Пример: электрика.', alt: 'Пример плана розеток и выключателей' },
              { ...I3.electrice, caption: '', alt: 'Пример электрических планов: потолок со светильниками, проводка на потолке, проводка, электрические соединения' },
              { ...I3.sanitareTevi, caption: 'Пример: сантехника и место для труб.' },
              { ...I3.tavanCornise, caption: 'Пример: высоты потолка и карнизы.' },
              { ...I3.pardoseala, caption: 'Пример: пол, тёплый пол, плинтусы и ковры.' },
              { ...I3.mobilierDimensiuni, caption: 'Пример: расстановка мебели с размерами.' }] },
        ],
        finalTitle: 'Что вы получаете в итоге',
        final: ['два варианта расстановки мебели и итоговый план с точными размерами предметов и проходов, для удобного движения по пространству;', 'две живые консультации с дизайнером;', '3D-визуализации, по 4–5 на каждую комнату, с каждого ракурса;', 'технический альбом для мастеров с очень подробными техническими планами;', 'итоговый проект в одном PDF.'],
      },
      en: {
        includesTitle: 'What it includes',
        sections: [
          { title: 'Site measurements', items: ['We come to your space and take all the measurements, from which we draw the plan of the rooms.'],
            figures: [{ ...B1.masuratori, caption: 'Example: photos from the site measurements, with the dimensions written directly on the walls.' }, { ...I3.releveu, caption: 'Example: the measured survey plan, drawn from our site measurements.' }] },
          { title: 'Two preference checklists, completed by you', items: [
              'The furniture checklist: you choose every piece of furniture you want, room by room (for example sofa, table, chairs, bed, bedside tables, wardrobes, shelves, chests of drawers).',
              'The finishes, colours and style checklist: you choose the style of the space, the colour palette and the finishes for each room: flooring (parquet, tiles, carpet), walls (paint, wallpaper, decorative panels), ceilings and lighting, doors, skirting boards, bathroom tiles, furniture materials and colours.'],
            note: 'Note: every option has an example photo, and you can write comments under each question. You complete them at home, with your family, in your own time.',
            figures: [{ ...B1.checklist, caption: 'Example: a few questions from the finishes checklist.' }] },
          { title: 'Two live conversations with the designer', items: [
              'The first conversation is a consultation with the designer: together we go through the completed checklists and each of your preferences. We tell you openly what can and cannot be done in your space (walls, services, dimensions, an indicative budget), give advice and suggest alternatives where needed.',
              'The second conversation: we present the two furniture layout options, explain the advantages of each and agree on the final one together.'] },
          { title: 'Replanning (where needed)', items: ['If needed, we replan the space before the furniture layout: we decide which walls are demolished and which new walls are built.'],
            figures: [{ ...I3.compartimentare, caption: 'Example: the partition plan, with the new plasterboard walls, their dimensions and the build-up of each wall.' }] },
          { title: 'Furniture layout: two options', items: ['We draw two layout options for the whole space, based on the checklists and the first conversation. We discuss them together, and you choose the option we take forward.'],
            figures: [{ ...I3.amplasareVariante, caption: 'Example: two furniture layout options for the same floor. In the second option (right), the kitchen island is turned, with the stools facing the living room, and the corner sofa is turned with its long side towards the kitchen. Every piece is designed to scale, with its dimensions in millimetres, chosen to fit the floor plan. The chosen option becomes the basis for the 3D design and the work on site.' }] },
          { title: '3D renders', items: ['We produce the 3D renders of the rooms from the checklists and the chosen layout: 4–5 renders for each room, so you can clearly see the furniture, colours, style, finishes and light fittings.'],
            figures: [{ ...I3.vizualizari, caption: 'Example: a few 3D renders from one of our projects.' }] },
          { title: 'Technical album for the builders', items: ['The basic plans the builders can work from:'],
            bullets: [
              'the sockets and switches plan (the position and height of every socket and switch);',
              'the ceiling plan with light fittings (the position, size and type of the light fittings);',
              'the ceiling wiring plan, the wiring plan and the electrical connections plan (the cable routes and which switch turns on each light fitting);',
              'the water and drainage connections plan (the position and height of every connection);',
              'the pipe space plan (the false ceiling zones for ventilation and drainage);',
              'the ceiling heights plan (the false ceiling by zone and how far it drops);',
              'the cornice plan (the type and position of the cornices);',
              'the underfloor heating plan (the heated zones, the thermostat and the manifold);',
              'the flooring plan (the type of flooring, the laying direction and the starting point);',
              'the skirting plan (the type of skirting and the walls it is fitted to);',
              'the rug plan (the size and position of the rugs);',
              'the furniture layout plan with dimensions.'],
            figures: [
              { ...I3.prize, caption: 'Example: electrics.', alt: 'Example of a sockets and switches plan' },
              { ...I3.electrice, caption: '', alt: 'Example of electrical plans: ceiling with light fittings, ceiling wiring, wiring, electrical connections' },
              { ...I3.sanitareTevi, caption: 'Example: plumbing and pipe space.' },
              { ...I3.tavanCornise, caption: 'Example: ceiling heights and cornices.' },
              { ...I3.pardoseala, caption: 'Example: flooring, underfloor heating, skirting and rugs.' },
              { ...I3.mobilierDimensiuni, caption: 'Example: the furniture layout with dimensions.' }] },
        ],
        finalTitle: 'What you receive at the end',
        final: ['two furniture layout options and the final plan, with fixed dimensions for the pieces and the passages, for a comfortable route through the space;', 'two live conversations with the designer;', 'the 3D renders, 4–5 for each room, from every angle;', 'the technical album for the builders, with very detailed technical plans;', 'the final project, in one PDF.'],
      },
    },
  },
  {
    id: 'advanced' /* 2026-12-18, cerut de Vlad: la albumul tehnic adăugat „planul de uși (dimensiunea golurilor de ușă și direcția de deschidere a ușii)” */, name: 'Advanced', price: 45, from: true,
    features: {
      /* 2026-12-18, cerut de Mihaela (Telegram, 16:14): „2 convorbiri live”, „disponibilitate în mesaje și apeluri”, „amplasare mobilier 2 variante + modificări disponibile”,
         „album tehnic integral avansat”, „vizualizări 3D + 2 runde de modificări”. Despre turul 360° nu a spus nimic: a rămas (e și în documentul pachetului).
         Înainte: „Convorbiri nelimitate”, „Disponibilitate 7 din 7…”, „…2 variante + brainstorming”, „Album tehnic integral”, „…2 runde de modificări + brainstorming”. */
      ro: ['Măsurători pe șantier', '2 convorbiri live', 'Disponibilitate în mesaje și apeluri', 'Amplasare mobilier: 2 variante + modificări disponibile', 'Album tehnic integral avansat', 'Vizualizări 3D + 2 runde de modificări', 'Tur virtual 360°'],
      ru: ['Замеры на объекте', '2 живые консультации', 'На связи: сообщения и звонки', 'Расстановка мебели: 2 варианта + правки', 'Полный расширенный технический альбом', '3D-визуализации + 2 раунда правок', 'Виртуальный тур 360°'],
      en: ['Site measurements', '2 live conversations', 'Available by message and phone', 'Furniture layout: 2 options + changes available', 'Full advanced technical album', '3D renders + 2 rounds of changes', '360° virtual tour'],
    },
    /* 2026-12-18: textul din documentul „Pachetul ADVANCED – 45 €/m²” (Nicolae), cu regulile stabilite de Vlad la Basic I: „spațiu” în loc de
       „locuință”, fără secțiunea „Plata”. RU și EN sunt traducerea lui, făcută de Claude. */
    details: {
      ro: {
        includesTitle: 'Ce include',
        sections: [
          { title: 'Măsurători pe șantier', items: ['Ne deplasăm la spațiul dumneavoastră și luăm toate măsurătorile, pe baza cărora realizăm planul încăperilor.'],
            figures: [{ ...B1.masuratori, caption: 'Exemplu: poze din măsurătorile pe șantier, cu cotele notate direct pe pereți.' }, { ...A4.releveu, caption: 'Exemplu: planul releveu, realizat după măsurătorile noastre de pe șantier.' }] },
          { title: 'Două checklisturi de preferințe, completate de dumneavoastră', items: ['Checklistul de mobilier: puteți alege fiecare piesă de mobilier dorită în interior, încăpere cu încăpere (de exemplu canapea, masă, scaune, pat, noptiere, dulapuri, rafturi, comode).', 'Checklistul de finisaje, culori și stil: alegeți stilul spațiului, paleta de culori și finisajele pentru fiecare încăpere: pardoseala (parchet, gresie, mochetă), pereții (vopsea, tapet, panouri decorative), tavanele și iluminatul, ușile, plintele, faianța și gresia din băi, materialele și culorile mobilierului.'],
            note: 'Notă: fiecare opțiune are o poză de exemplu, iar sub fiecare întrebare puteți scrie comentarii. Le completați acasă, împreună cu familia, fără grabă.',
            figures: [{ ...B1.checklist, caption: 'Exemplu: câteva întrebări din checklistul de finisaje.' }] },
          { title: 'Două convorbiri live cu designerul', items: ['Prima convorbire este o consultație cu designerul: analizăm împreună checklisturile completate și fiecare preferință a dumneavoastră. Vă spunem deschis ce se poate realiza în spațiul dumneavoastră și ce nu (pereți, instalații, dimensiuni, buget orientativ), vă dăm sfaturi și vă propunem soluții alternative acolo unde este cazul.', 'A doua convorbire: vă prezentăm cele două variante de amplasare a mobilierului, explicăm avantajele fiecăreia și stabilim împreună varianta finală.'] },
          { title: 'Disponibilitatea designerului, de luni până vineri, 9:00–17:00', items: ['Pe lângă cele două convorbiri live, suntem disponibili pentru dumneavoastră în mesaje scrise și vocale, de luni până vineri, între orele 9:00 și 17:00.', 'Răspundem atât dumneavoastră, cât și meșterilor: vă îndrumăm, vă consultăm și vă ajutăm să rezolvați problemele care apar pe parcurs.'] },
          { title: 'Replanificare (la necesitate)', items: ['Dacă este nevoie, replanificăm spațiul înainte de amplasarea mobilierului: stabilim pereții care se demolează și pereții noi care se construiesc.'],
            figures: [{ ...A4.compartimentare, caption: 'Exemplu: planul de compartimentare, cu pereții noi din gips-carton, cotele lor și structura fiecărui perete.' }] },
          { title: 'Amplasarea mobilierului: două variante, cu modificări', items: ['Realizăm două variante de amplasare pentru tot spațiul, pe baza checklisturilor și a primei convorbiri. Le discutăm împreună, iar dumneavoastră alegeți varianta cu care mergem mai departe.', 'Dacă după cele două variante mai doriți schimbări, facem modificările cerute de dumneavoastră la amplasare, până când planul vă convine pe deplin.'],
            figures: [{ ...A4.amplasareVariante, caption: 'Exemplu: două variante de amplasare a mobilierului pentru același etaj. În varianta a doua (dreapta), insula din bucătărie este rotită, cu scaunele spre living, iar canapeaua de colț este întoarsă, cu partea lungă spre bucătărie. Fiecare piesă este proiectată la scară, cu dimensiunile ei în milimetri, gândite astfel încât să se încadreze ideal în planimetrie. Varianta aleasă devine baza proiectării 3D și a lucrului pe șantier.' }] },
          { title: 'Vizualizări 3D, cu două runde de modificări', items: ['Realizăm vizualizările 3D ale încăperilor pe baza checklisturilor și a variantei de amplasare alese: câte 4–5 vizualizări pentru fiecare cameră, ca să vedeți clar mobilierul, culorile, stilul, finisajele și corpurile de iluminat.', 'Prima rundă de modificări: după ce vedeți vizualizările, adunăm toate preferințele dumneavoastră și le modificăm.', 'A doua rundă de modificări: dacă mai doriți schimbări, modificăm încă o dată, ca să ajungem exact la interiorul pe care vi-l doriți.'],
            figures: [{ ...A4.vizualizari, caption: 'Exemplu: câteva vizualizări 3D dintr-un proiect realizat de noi.' }, { ...A4.rundeModificari, caption: 'Exemplu: aceeași încăpere după prima rundă de modificări (stânga) și după a doua rundă (dreapta). Se schimbă culorile, finisajele, mobilierul și decorul, până ajungem la interiorul dorit.' }] },
          { title: 'Tur virtual 360°', items: ['Pe lângă vizualizările 3D, realizăm turul virtual 360° al spațiului: intrați virtual în fiecare încăpere și vă rotiți în spațiu, ca să vedeți totul și mai clar, din orice unghi.'],
            figures: [{ ...A4.tur360, caption: 'Exemplu: o captură din turul virtual 360° al unui proiect realizat de noi.' }] },
          { title: 'Album tehnic pentru meșteri', items: ['Planurile de bază după care meșterii pot executa lucrările:'],
            bullets: ['planul de prize și întrerupătoare (poziția și înălțimea fiecărei prize și a fiecărui întrerupător);', 'planul de tavan cu corpuri de iluminat (poziția, dimensiunile și tipul corpurilor de iluminat);', 'planul de tavan cu cabluri electrice, planul de cabluri electrice și planul de conexiuni electrice (traseele cablurilor și ce întrerupător aprinde fiecare corp de iluminat);', 'planul de racorduri apă și canalizare (poziția și înălțimea fiecărui racord);', 'planul de spațiu pentru țevi (zonele de tavan fals pentru ventilație și canalizare);', 'planul de înălțimi tavan (tavanul fals pe zone și cu cât coboară);', 'planul de cornișe (tipul și poziția cornișelor);', 'planul de încălzire prin pardoseală (zonele încălzite, termostatul și distribuitorul);', 'planul de pardoseală (tipul de pardoseală, sensul de montaj și punctul de început);', 'planul de plinte (tipul plintei și pereții pe care se montează);', 'planul de covoare (dimensiunile și poziția covoarelor);', 'planul de uși (dimensiunea golurilor de ușă și direcția de deschidere a ușii);', 'planul de amplasare a mobilierului cu dimensiuni;', 'desfășuratele pe încăperi (fiecare perete văzut din față, cu mobilierul, molding-urile, cornișele, plintele, aplicele și toate dimensiunile).'],
            figures: [{ ...A4.prize, caption: 'Exemplu: electricitate.', alt: 'Exemplu de plan de prize și întrerupătoare' }, { ...A4.electrice, caption: '', alt: 'Exemplu de planuri electrice: tavan cu corpuri de iluminat, tavan cu cabluri electrice, cabluri electrice, conexiuni electrice' }, { ...A4.sanitareTevi, caption: 'Exemplu: instalații sanitare și spațiu pentru țevi.' }, { ...A4.tavanCornise, caption: 'Exemplu: înălțimi tavan și cornișe.' }, { ...A4.pardoseala, caption: 'Exemplu: pardoseală, încălzire prin pardoseală, plinte și covoare.' }, { ...A4.mobilierDimensiuni, caption: 'Exemplu: amplasarea mobilierului cu dimensiuni.' }, { ...A4.desfasurate1, caption: 'Exemplu: desfășurate pe încăperi: sufragerie, living, antreu, birou, cameră tehnică, băi, dormitoare și garderobă.' }, { ...A4.desfasurate2, caption: '', alt: 'Exemplu de desfășurate: cameră tehnică, băi, dormitoare și garderobă' }] },
          { title: 'Oferte din magazine', items: ['Pentru fiecare produs din proiect (mobilier, corpuri de iluminat, finisaje, obiecte sanitare, decor), vă pregătim ofertele din magazine, ca să știți de unde să cumpărați și cât costă.'] },
        ],
        finalTitle: 'Ce primiți la final',
        final: ['două variante de amplasare a mobilierului, modificările cerute de dumneavoastră și planul final, cu dimensiunile fixe ale pieselor și ale trecerilor, pentru un circuit corect de mers prin spațiu;', 'două convorbiri live cu designerul;', 'disponibilitatea designerului în mesaje scrise și vocale, de luni până vineri, 9:00–17:00, pentru dumneavoastră și pentru meșteri;', 'vizualizările 3D, câte 4–5 pentru fiecare cameră, din fiecare unghi, cu două runde de modificări;', 'turul virtual 360° al spațiului;', 'albumul tehnic integral;', 'ofertele din magazine pentru produsele din proiect;', 'proiectul final, într-un PDF.'],
      },
      ru: {
        includesTitle: 'Что входит',
        sections: [
          { title: 'Замеры на объекте', items: ['Мы приезжаем к вам и снимаем все размеры, по которым делаем план помещений.'],
            figures: [{ ...B1.masuratori, caption: 'Пример: фото с замеров на объекте, размеры отмечены прямо на стенах.' }, { ...A4.releveu, caption: 'Пример: обмерный план, выполненный по нашим замерам на объекте.' }] },
          { title: 'Два чек-листа предпочтений, которые заполняете вы', items: ['Чек-лист мебели: вы выбираете каждый предмет мебели, комната за комнатой (например, диван, стол, стулья, кровать, тумбочки, шкафы, полки, комоды).', 'Чек-лист отделки, цветов и стиля: вы выбираете стиль пространства, цветовую палитру и отделку для каждой комнаты: пол (паркет, плитка, ковролин), стены (краска, обои, декоративные панели), потолки и освещение, двери, плинтусы, плитку в ванных, материалы и цвета мебели.'],
            note: 'Примечание: у каждого варианта есть фото-пример, а под каждым вопросом можно оставить комментарий. Вы заполняете их дома, вместе с семьёй, без спешки.',
            figures: [{ ...B1.checklist, caption: 'Пример: несколько вопросов из чек-листа отделки.' }] },
          { title: 'Две живые консультации с дизайнером', items: ['Первая консультация: вместе с дизайнером мы разбираем заполненные чек-листы и каждое ваше пожелание. Честно говорим, что можно сделать в вашем пространстве, а что нет (стены, инженерные сети, размеры, ориентировочный бюджет), даём советы и предлагаем альтернативные решения, где это нужно.', 'Вторая консультация: мы показываем два варианта расстановки мебели, объясняем плюсы каждого и вместе выбираем окончательный.'] },
          { title: 'Дизайнер на связи с понедельника по пятницу, 9:00–17:00', items: ['Помимо двух живых консультаций, мы на связи в текстовых и голосовых сообщениях, с понедельника по пятницу, с 9:00 до 17:00.', 'Отвечаем и вам, и мастерам: направляем, консультируем и помогаем решать вопросы, которые возникают по ходу работ.'] },
          { title: 'Перепланировка (при необходимости)', items: ['Если нужно, мы перепланируем пространство до расстановки мебели: определяем, какие стены сносятся и какие новые стены возводятся.'],
            figures: [{ ...A4.compartimentare, caption: 'Пример: план перегородок с новыми стенами из гипсокартона, их размерами и конструкцией каждой стены.' }] },
          { title: 'Расстановка мебели: два варианта, с правками', items: ['Мы делаем два варианта расстановки для всего пространства, по чек-листам и итогам первой консультации. Обсуждаем их вместе, а вы выбираете вариант, с которым идём дальше.', 'Если после двух вариантов вы хотите ещё что-то изменить, мы вносим ваши правки в расстановку, пока план не будет полностью вас устраивать.'],
            figures: [{ ...A4.amplasareVariante, caption: 'Пример: два варианта расстановки мебели для одного этажа. Во втором варианте (справа) кухонный остров повёрнут, стулья смотрят в сторону гостиной, а угловой диван развёрнут длинной стороной к кухне. Каждый предмет спроектирован в масштабе, с размерами в миллиметрах, подобранными так, чтобы идеально вписаться в планировку. Выбранный вариант становится основой 3D-проектирования и работ на объекте.' }] },
          { title: '3D-визуализации, с двумя раундами правок', items: ['Мы делаем 3D-визуализации помещений по чек-листам и выбранному варианту расстановки: по 4–5 визуализаций на каждую комнату, чтобы вы ясно видели мебель, цвета, стиль, отделку и светильники.', 'Первый раунд правок: после того как вы посмотрите визуализации, мы собираем все ваши пожелания и вносим изменения.', 'Второй раунд правок: если вы хотите ещё что-то изменить, мы правим ещё раз, чтобы получить именно тот интерьер, который вы хотите.'],
            figures: [{ ...A4.vizualizari, caption: 'Пример: несколько 3D-визуализаций из нашего проекта.' }, { ...A4.rundeModificari, caption: 'Пример: одно и то же помещение после первого раунда правок (слева) и после второго (справа). Меняются цвета, отделка, мебель и декор, пока не получится нужный интерьер.' }] },
          { title: 'Виртуальный тур 360°', items: ['Помимо 3D-визуализаций, мы делаем виртуальный тур 360° по пространству: вы виртуально заходите в каждую комнату и осматриваетесь, чтобы увидеть всё ещё яснее, с любого ракурса.'],
            figures: [{ ...A4.tur360, caption: 'Пример: кадр из виртуального тура 360° по одному из наших проектов.' }] },
          { title: 'Технический альбом для мастеров', items: ['Основные планы, по которым мастера могут выполнять работы:'],
            bullets: ['план розеток и выключателей (положение и высота каждой розетки и каждого выключателя);', 'план потолка со светильниками (положение, размеры и тип светильников);', 'план электропроводки на потолке, план электропроводки и план электрических соединений (трассы кабелей и какой выключатель включает каждый светильник);', 'план выводов воды и канализации (положение и высота каждого вывода);', 'план места для труб (зоны подвесного потолка для вентиляции и канализации);', 'план высот потолка (подвесной потолок по зонам и на сколько он опускается);', 'план карнизов (тип и положение карнизов);', 'план тёплого пола (обогреваемые зоны, термостат и коллектор);', 'план пола (тип покрытия, направление укладки и точка начала);', 'план плинтусов (тип плинтуса и стены, на которые он монтируется);', 'план ковров (размеры и положение ковров);', 'план дверей (размеры дверных проёмов и направление открывания двери);', 'план расстановки мебели с размерами;', 'развёртки по помещениям (каждая стена анфас, с мебелью, молдингами, карнизами, плинтусами, бра и всеми размерами).'],
            figures: [{ ...A4.prize, caption: 'Пример: электрика.', alt: 'Пример плана розеток и выключателей' }, { ...A4.electrice, caption: '', alt: 'Пример электрических планов: потолок со светильниками, проводка на потолке, проводка, электрические соединения' }, { ...A4.sanitareTevi, caption: 'Пример: сантехника и место для труб.' }, { ...A4.tavanCornise, caption: 'Пример: высоты потолка и карнизы.' }, { ...A4.pardoseala, caption: 'Пример: пол, тёплый пол, плинтусы и ковры.' }, { ...A4.mobilierDimensiuni, caption: 'Пример: расстановка мебели с размерами.' }, { ...A4.desfasurate1, caption: 'Пример: развёртки по помещениям: столовая, гостиная, прихожая, кабинет, техническая комната, ванные, спальни и гардеробная.' }, { ...A4.desfasurate2, caption: '', alt: 'Пример развёрток: техническая комната, ванные, спальни и гардеробная' }] },
          { title: 'Предложения из магазинов', items: ['Для каждого товара из проекта (мебель, светильники, отделка, сантехника, декор) мы готовим предложения из магазинов, чтобы вы знали, где покупать и сколько это стоит.'] },
        ],
        finalTitle: 'Что вы получаете в итоге',
        final: ['два варианта расстановки мебели, ваши правки и итоговый план с точными размерами предметов и проходов, для удобного движения по пространству;', 'две живые консультации с дизайнером;', 'дизайнер на связи в текстовых и голосовых сообщениях, с понедельника по пятницу, 9:00–17:00, для вас и для мастеров;', '3D-визуализации, по 4–5 на каждую комнату, с каждого ракурса, с двумя раундами правок;', 'виртуальный тур 360° по пространству;', 'полный технический альбом;', 'предложения из магазинов на товары из проекта;', 'итоговый проект в одном PDF.'],
      },
      en: {
        includesTitle: 'What it includes',
        sections: [
          { title: 'Site measurements', items: ['We come to your space and take all the measurements, from which we draw the plan of the rooms.'],
            figures: [{ ...B1.masuratori, caption: 'Example: photos from the site measurements, with the dimensions written directly on the walls.' }, { ...A4.releveu, caption: 'Example: the measured survey plan, drawn from our site measurements.' }] },
          { title: 'Two preference checklists, completed by you', items: ['The furniture checklist: you choose every piece of furniture you want, room by room (for example sofa, table, chairs, bed, bedside tables, wardrobes, shelves, chests of drawers).', 'The finishes, colours and style checklist: you choose the style of the space, the colour palette and the finishes for each room: flooring (parquet, tiles, carpet), walls (paint, wallpaper, decorative panels), ceilings and lighting, doors, skirting boards, bathroom tiles, furniture materials and colours.'],
            note: 'Note: every option has an example photo, and you can write comments under each question. You complete them at home, with your family, in your own time.',
            figures: [{ ...B1.checklist, caption: 'Example: a few questions from the finishes checklist.' }] },
          { title: 'Two live conversations with the designer', items: ['The first conversation is a consultation with the designer: together we go through the completed checklists and each of your preferences. We tell you openly what can and cannot be done in your space (walls, services, dimensions, an indicative budget), give advice and suggest alternatives where needed.', 'The second conversation: we present the two furniture layout options, explain the advantages of each and agree on the final one together.'] },
          { title: 'The designer is available Monday to Friday, 9:00–17:00', items: ['Besides the two live conversations, we are available to you by text and voice message, Monday to Friday, between 9:00 and 17:00.', 'We answer both you and the builders: we guide you, advise you and help you solve the problems that come up along the way.'] },
          { title: 'Replanning (where needed)', items: ['If needed, we replan the space before the furniture layout: we decide which walls are demolished and which new walls are built.'],
            figures: [{ ...A4.compartimentare, caption: 'Example: the partition plan, with the new plasterboard walls, their dimensions and the build-up of each wall.' }] },
          { title: 'Furniture layout: two options, with changes', items: ['We draw two layout options for the whole space, based on the checklists and the first conversation. We discuss them together, and you choose the option we take forward.', 'If you still want changes after the two options, we make the changes you ask for in the layout, until the plan suits you fully.'],
            figures: [{ ...A4.amplasareVariante, caption: 'Example: two furniture layout options for the same floor. In the second option (right), the kitchen island is turned, with the stools facing the living room, and the corner sofa is turned with its long side towards the kitchen. Every piece is designed to scale, with its dimensions in millimetres, chosen to fit the floor plan. The chosen option becomes the basis for the 3D design and the work on site.' }] },
          { title: '3D renders, with two rounds of changes', items: ['We produce the 3D renders of the rooms from the checklists and the chosen layout: 4–5 renders for each room, so you can clearly see the furniture, colours, style, finishes and light fittings.', 'The first round of changes: after you see the renders, we gather all your preferences and change them.', 'The second round of changes: if you still want changes, we revise once more, to arrive at exactly the interior you want.'],
            figures: [{ ...A4.vizualizari, caption: 'Example: a few 3D renders from one of our projects.' }, { ...A4.rundeModificari, caption: 'Example: the same room after the first round of changes (left) and after the second round (right). The colours, finishes, furniture and decor change until we reach the interior you want.' }] },
          { title: '360° virtual tour', items: ['Besides the 3D renders, we produce the 360° virtual tour of the space: you step into each room virtually and look around, to see everything even more clearly, from any angle.'],
            figures: [{ ...A4.tur360, caption: 'Example: a still from the 360° virtual tour of one of our projects.' }] },
          { title: 'Technical album for the builders', items: ['The basic plans the builders can work from:'],
            bullets: ['the sockets and switches plan (the position and height of every socket and switch);', 'the ceiling plan with light fittings (the position, size and type of the light fittings);', 'the ceiling wiring plan, the wiring plan and the electrical connections plan (the cable routes and which switch turns on each light fitting);', 'the water and drainage connections plan (the position and height of every connection);', 'the pipe space plan (the false ceiling zones for ventilation and drainage);', 'the ceiling heights plan (the false ceiling by zone and how far it drops);', 'the cornice plan (the type and position of the cornices);', 'the underfloor heating plan (the heated zones, the thermostat and the manifold);', 'the flooring plan (the type of flooring, the laying direction and the starting point);', 'the skirting plan (the type of skirting and the walls it is fitted to);', 'the rug plan (the size and position of the rugs);', 'the door plan (the size of the door openings and the direction each door opens);', 'the furniture layout plan with dimensions;', 'the room elevations (every wall seen from the front, with the furniture, mouldings, cornices, skirting, wall lights and all the dimensions).'],
            figures: [{ ...A4.prize, caption: 'Example: electrics.', alt: 'Example of a sockets and switches plan' }, { ...A4.electrice, caption: '', alt: 'Example of electrical plans: ceiling with light fittings, ceiling wiring, wiring, electrical connections' }, { ...A4.sanitareTevi, caption: 'Example: plumbing and pipe space.' }, { ...A4.tavanCornise, caption: 'Example: ceiling heights and cornices.' }, { ...A4.pardoseala, caption: 'Example: flooring, underfloor heating, skirting and rugs.' }, { ...A4.mobilierDimensiuni, caption: 'Example: the furniture layout with dimensions.' }, { ...A4.desfasurate1, caption: 'Example: room elevations: dining room, living room, hallway, study, utility room, bathrooms, bedrooms and dressing room.' }, { ...A4.desfasurate2, caption: '', alt: 'Example of elevations: utility room, bathrooms, bedrooms and dressing room' }] },
          { title: 'Offers from shops', items: ['For every product in the project (furniture, light fittings, finishes, sanitaryware, decor), we prepare the offers from shops, so you know where to buy and how much it costs.'] },
        ],
        finalTitle: 'What you receive at the end',
        final: ['two furniture layout options, the changes you ask for and the final plan, with fixed dimensions for the pieces and the passages, for a comfortable route through the space;', 'two live conversations with the designer;', 'the designer available by text and voice message, Monday to Friday, 9:00–17:00, for you and for the builders;', 'the 3D renders, 4–5 for each room, from every angle, with two rounds of changes;', 'the 360° virtual tour of the space;', 'the full technical album;', 'the offers from shops for the products in the project;', 'the final project, in one PDF.'],
      },
    },
  },
  {
    id: 'full', name: 'Full', price: null,
    features: {
      ro: [`Orice pachet dintre: Intermediate, Advanced + renovare (de la ${RENOVATION_FROM}€/m²)`], // 2026-12-03, cerut: o singură informație, deci un singur rând (un cristal); 2026-12-18, Vlad: fără Basic II (documentul Full: doar Intermediate sau Advanced)
      ru: [`Любой пакет на выбор: Intermediate, Advanced + ремонт (от ${RENOVATION_FROM}€/м²)`],
      en: [`Any of these packages: Intermediate, Advanced + renovation (from €${RENOVATION_FROM}/m²)`],
    },
    /* 2026-12-18: textul din documentul „Pachetul FULL – proiect + implementare” (Nicolae), cu regula lui Vlad „spațiu” în loc de „locuință”.
       Documentul nu are poze. RU și EN sunt traducerea lui, făcută de Claude. */
    details: {
      ro: {
        lead: ['Pachetul FULL = proiectul de design + implementarea.', 'Prețul: pachetul de design ales + implementarea, de la 10 €/m².', 'Cu ce pachet se poate alege: doar cu INTERMEDIATE (30 €/m²) sau ADVANCED (45 €/m²).', 'De ce: doar aceste două pachete au albumul tehnic cu planurile de execuție. Meșterii lucrează după aceste planuri, iar noi verificăm șantierul după ele.'],
        includesTitle: 'Ce include',
        sections: [
          { title: 'Vizite la șantier și comunicarea cu furnizorii și echipele de meșteri', items: ['Venim la șantier atunci când apar întrebări sau situații care necesită prezența noastră.', 'Comunicăm cu furnizorii și cu echipele de meșteri la orice etapă a renovării și la orice problemă sau eroare apărută, ca să o clarificăm și să o rezolvăm conform proiectului.'] },
          { title: 'Verificarea etapelor importante din șantier', items: ['Urmărim pe șantier cinci etape, ca execuția să corespundă proiectului:'],
            bullets: ['Electricitate: firele electrice corespund cu proiectul, atât pe tavan, cât și pe pereți. Nu este omis niciun punct (prize, întrerupătoare, spoturi, aplice, alimentări LED), iar dimensiunile fixe sunt respectate.', 'Apeduct și canalizare: punctele de apeduct și canalizare sunt executate conform proiectului, cu dimensiunile și înălțimile respectate.', 'Construcția tavanului din gips-carton: sunt executate toate nișele pentru draperii, la dimensiunile din proiect, toate spoturile au diametrul corect și sunt prevăzute toate șinele magnetice.', 'Îmbinarea materialelor pe pardoseală: materialele sunt la același nivel, fără prag sau profile la vedere, iar totul este aliniat corect.', 'Placarea băii cu gresie: gresia este montată conform planului 2D de amplasare a gresiei pe pereți.'] },
          { title: 'Oferte de preț, selectarea și comandarea produselor', items: ['Pregătim ofertele de preț pentru produsele și elementele prevăzute în proiect, pe măsură ce ajungem la etapa respectivă.', 'Selectăm produsele necesare proiectului.', 'Plasăm comenzile pentru produsele selectate.'] },
          { title: 'Deplasări în showroomuri și alegerile estetice', items: ['Mergem în showroomuri pentru alegerea și combinarea materialelor, stofelor, culorilor și finisajelor.', 'Facem alegerile estetice necesare pe parcursul implementării.'],
            note: 'Notă: materialele, culorile și finisajele sunt deja alese în proiectul 3D, însă în realitate verificăm dacă se combină ideal, în funcție de lumină, texturi și alți factori.' },
          { title: 'Coordonarea mobilierului', items: ['Mobilierul de corp (bucătării, dressinguri, mobilier de baie, living): urmărim proiectarea tehnică, alegerea materialelor și a feroneriei, producția și montajul, ca fiecare piesă să se integreze în spațiu așa cum este în proiect.', 'Mobilierul moale (canapele, paturi, fotolii, scaune, textile decorative): coordonăm comanda, tapițeria, dimensiunile și livrarea, ca culorile și texturile să corespundă conceptului.'] },
          { title: 'Achiziții și livrări', items: ['Comandăm și recepționăm materialele de finisaj și instalațiile: gresia, faianța, parchetul, ușile, obiectele sanitare, bateriile, corpurile de iluminat.', 'Ne ocupăm de procurarea și livrarea electrocasnicelor, saltelelor, perdelelor, draperiilor, covoarelor, plaselor de țânțari și a altor accesorii necesare.', 'Gestionăm eventualele returnări sau înlocuiri.'] },
          { title: 'Pregătire completă „la cheie”', items: ['Curățenie profesională: se efectuează curățenia generală după renovare, ca fiecare suprafață să strălucească.', 'Aranjare și organizare: patul este îmbrăcat cu lenjerie curată, farfuriile, cratițele și ustensilele de bucătărie sunt așezate în dulapuri, iar tacâmurile sunt organizate în sertare.'],
            endNote: 'Rezultatul? Nu aflați de problemele tehnice sau logistice de pe parcurs. La final, primiți cheia unui spațiu complet funcțional, curat și gata de locuit, în care nu mai rămâne decât să vă aduceți lucrurile personale.' },
        ],
        about: { title: 'Ce este important să știți despre implementare', before: ['Rolul nostru este să ne asigurăm că proiectul realizat este transpus corect în realitate și că elementele prevăzute în proiect nu sunt omise sau executate într-o poziție greșită.', 'Important: există o delimitare între responsabilitatea designerului și responsabilitatea echipelor de execuție:'],
          bullets: ['Nu instruim de la zero echipele de meșteri în meseria lor. Fiecare specialist trebuie să cunoască tehnologia și modul corect de execuție al lucrărilor pentru care a fost contractat.', 'Calitatea efectivă a execuției lucrărilor aparține echipei care le realizează. Noi putem observa, semnala și solicita corectarea unei neconformități față de proiect, însă nu putem prelua responsabilitatea profesională a executantului.', 'Nu calculăm cantitățile pentru materiale de construcție, cabluri electrice, trasee de climatizare sau alte elemente care țin de calculele și expertiza tehnică a specialiștilor din șantier.'],
          after: ['Exemplu: dacă observăm că îmbinarea dintre două materiale de pardoseală este realizată într-un loc diferit față de proiect, intervenim și solicităm corectarea acesteia. Însă execuția tehnică propriu-zisă și calitatea lucrării rămân responsabilitatea meșterului.', 'Implementarea nu presupune prezența permanentă a designerului în șantier. Nu stăm zilnic lângă echipe pentru a supraveghea fiecare operațiune executată, ci intervenim și verificăm etapele importante, respectarea proiectului și situațiile în care este necesară expertiza noastră.'] },
        finalTitle: 'Ce primiți la final',
        final: ['vizite la șantier atunci când este nevoie de prezența noastră și comunicarea cu furnizorii și meșterii la orice etapă și la orice problemă apărută;', 'verificarea celor cinci etape de pe șantier, conform proiectului: electricitate, apeduct și canalizare, tavanul din gips-carton, îmbinarea materialelor pe pardoseală și placarea băii cu gresie;', 'ofertele de preț, selecția și comenzile pentru produsele din proiect;', 'deplasări în showroomuri, unde verificăm în realitate cum se combină materialele, stofele, culorile și finisajele alese în 3D;', 'coordonarea mobilierului de corp și a mobilierului moale;', 'achizițiile și recepția materialelor, a echipării și a accesoriilor, cu gestionarea eventualelor returnări sau înlocuiri;', 'curățenia profesională și aranjarea spațiului, gata de locuit.'],
      },
      ru: {
        lead: ['Пакет FULL = дизайн-проект + реализация.', 'Цена: выбранный пакет дизайна + реализация, от 10 €/м².', 'С каким пакетом можно выбрать: только с INTERMEDIATE (30 €/м²) или ADVANCED (45 €/м²).', 'Почему: только в этих двух пакетах есть технический альбом с рабочими планами. Мастера работают по этим планам, а мы проверяем по ним объект.'],
        includesTitle: 'Что входит',
        sections: [
          { title: 'Выезды на объект и общение с поставщиками и бригадами мастеров', items: ['Мы приезжаем на объект, когда появляются вопросы или ситуации, требующие нашего присутствия.', 'Общаемся с поставщиками и бригадами мастеров на любом этапе ремонта и при любой проблеме или ошибке, чтобы прояснить её и решить по проекту.'] },
          { title: 'Проверка важных этапов на объекте', items: ['Мы контролируем на объекте пять этапов, чтобы исполнение соответствовало проекту:'],
            bullets: ['Электрика: проводка соответствует проекту и на потолке, и на стенах. Не пропущена ни одна точка (розетки, выключатели, споты, бра, питание LED), а фиксированные размеры соблюдены.', 'Водопровод и канализация: точки водопровода и канализации выполнены по проекту, с соблюдением размеров и высот.', 'Монтаж потолка из гипсокартона: выполнены все ниши для штор по размерам из проекта, все споты нужного диаметра, предусмотрены все магнитные шины.', 'Стык материалов на полу: материалы на одном уровне, без порога и видимых профилей, и всё выровнено правильно.', 'Облицовка ванной плиткой: плитка уложена по 2D-плану раскладки плитки на стенах.'] },
          { title: 'Ценовые предложения, подбор и заказ товаров', items: ['Готовим ценовые предложения на товары и элементы, предусмотренные проектом, по мере того как доходим до соответствующего этапа.', 'Подбираем товары, нужные для проекта.', 'Размещаем заказы на выбранные товары.'] },
          { title: 'Поездки в шоурумы и эстетические решения', items: ['Ездим в шоурумы, чтобы выбрать и сочетать материалы, ткани, цвета и отделку.', 'Принимаем эстетические решения, нужные по ходу реализации.'],
            note: 'Примечание: материалы, цвета и отделка уже выбраны в 3D-проекте, но вживую мы проверяем, идеально ли они сочетаются, с учётом света, фактур и других факторов.' },
          { title: 'Координация мебели', items: ['Корпусная мебель (кухни, гардеробные, мебель для ванной, гостиная): следим за техническим проектированием, выбором материалов и фурнитуры, производством и монтажом, чтобы каждый предмет вписался в пространство так, как в проекте.', 'Мягкая мебель (диваны, кровати, кресла, стулья, декоративный текстиль): координируем заказ, обивку, размеры и доставку, чтобы цвета и фактуры соответствовали концепции.'] },
          { title: 'Закупки и доставки', items: ['Заказываем и принимаем отделочные материалы и оборудование: плитку, паркет, двери, сантехнику, смесители, светильники.', 'Занимаемся закупкой и доставкой бытовой техники, матрасов, тюля, штор, ковров, москитных сеток и других нужных аксессуаров.', 'Берём на себя возможные возвраты или замены.'] },
          { title: 'Полная подготовка «под ключ»', items: ['Профессиональная уборка: проводится генеральная уборка после ремонта, чтобы каждая поверхность блестела.', 'Расстановка и порядок: кровать застелена чистым бельём, тарелки, кастрюли и кухонные принадлежности разложены по шкафам, а столовые приборы разложены по ящикам.'],
            endNote: 'Результат? Вы не узнаёте о технических и организационных проблемах по ходу работ. В итоге вы получаете ключ от полностью готового, чистого пространства, в котором можно жить и куда остаётся только привезти личные вещи.' },
        ],
        about: { title: 'Что важно знать о реализации', before: ['Наша роль в том, чтобы проект был правильно перенесён в реальность, а предусмотренные им элементы не были пропущены или выполнены не на своём месте.', 'Важно: ответственность дизайнера и ответственность бригад исполнителей разграничены:'],
          bullets: ['Мы не обучаем бригады мастеров их профессии с нуля. Каждый специалист должен знать технологию и правильный способ выполнения работ, на которые он нанят.', 'Фактическое качество выполнения работ лежит на бригаде, которая их делает. Мы можем заметить несоответствие проекту, указать на него и потребовать исправления, но не можем взять на себя профессиональную ответственность исполнителя.', 'Мы не считаем количество строительных материалов, электрических кабелей, трасс кондиционирования и других элементов, которые относятся к расчётам и технической экспертизе специалистов на объекте.'],
          after: ['Пример: если мы видим, что стык двух напольных материалов сделан не там, где в проекте, мы вмешиваемся и требуем его исправить. Но само техническое исполнение и качество работы остаются ответственностью мастера.', 'Реализация не предполагает постоянного присутствия дизайнера на объекте. Мы не стоим каждый день рядом с бригадами, наблюдая за каждой операцией, а вмешиваемся и проверяем важные этапы, соблюдение проекта и ситуации, где нужна наша экспертиза.'] },
        finalTitle: 'Что вы получаете в итоге',
        final: ['выезды на объект, когда нужно наше присутствие, и общение с поставщиками и мастерами на любом этапе и при любой проблеме;', 'проверку пяти этапов на объекте по проекту: электрика, водопровод и канализация, потолок из гипсокартона, стык материалов на полу и облицовка ванной плиткой;', 'ценовые предложения, подбор и заказы товаров из проекта;', 'поездки в шоурумы, где мы вживую проверяем, как сочетаются материалы, ткани, цвета и отделка, выбранные в 3D;', 'координацию корпусной и мягкой мебели;', 'закупки и приёмку материалов, оборудования и аксессуаров, с оформлением возможных возвратов или замен;', 'профессиональную уборку и расстановку вещей в пространстве, готовом к жизни.'],
      },
      en: {
        lead: ['The FULL package = the design project + implementation.', 'The price: the chosen design package + implementation, from €10/m².', 'Which package it can be chosen with: only INTERMEDIATE (€30/m²) or ADVANCED (€45/m²).', 'Why: only these two packages have the technical album with the construction plans. The builders work from these plans, and we check the site against them.'],
        includesTitle: 'What it includes',
        sections: [
          { title: 'Site visits and communication with suppliers and the building teams', items: ['We come to the site when questions or situations arise that need us there.', 'We communicate with the suppliers and the building teams at any stage of the renovation and for any problem or error that comes up, to clarify it and resolve it according to the project.'] },
          { title: 'Checking the important stages on site', items: ['We follow five stages on site, so that the work matches the project:'],
            bullets: ['Electrics: the wiring matches the project, on both the ceiling and the walls. No point is left out (sockets, switches, spotlights, wall lights, LED supplies), and the fixed dimensions are respected.', 'Water supply and drainage: the water and drainage points are built according to the project, with the dimensions and heights respected.', 'Building the plasterboard ceiling: all the curtain recesses are built to the dimensions in the project, all the spotlights have the right diameter and all the magnetic tracks are provided.', 'Joining the flooring materials: the materials are at the same level, with no threshold or visible profiles, and everything is aligned correctly.', 'Tiling the bathroom: the tiles are laid according to the 2D plan of the tile layout on the walls.'] },
          { title: 'Price offers, selecting and ordering the products', items: ['We prepare the price offers for the products and elements in the project, as we reach each stage.', 'We select the products the project needs.', 'We place the orders for the selected products.'] },
          { title: 'Showroom visits and the aesthetic choices', items: ['We go to showrooms to choose and combine the materials, fabrics, colours and finishes.', 'We make the aesthetic choices needed during implementation.'],
            note: 'Note: the materials, colours and finishes are already chosen in the 3D project, but in reality we check that they combine well, depending on light, textures and other factors.' },
          { title: 'Coordinating the furniture', items: ['Fitted furniture (kitchens, dressing rooms, bathroom furniture, living room): we follow the technical design, the choice of materials and hardware, production and fitting, so that every piece fits into the space as it is in the project.', 'Upholstered furniture (sofas, beds, armchairs, chairs, decorative textiles): we coordinate the order, the upholstery, the dimensions and the delivery, so that the colours and textures match the concept.'] },
          { title: 'Purchases and deliveries', items: ['We order and receive the finishing materials and fittings: tiles, parquet, doors, sanitaryware, taps, light fittings.', 'We handle the purchase and delivery of the appliances, mattresses, sheers, curtains, rugs, insect screens and other accessories needed.', 'We manage any returns or replacements.'] },
          { title: 'Complete turnkey preparation', items: ['Professional cleaning: the general clean after the renovation is carried out, so that every surface shines.', 'Arranging and organising: the bed is made with clean linen, the plates, pans and kitchen utensils are put away in the cupboards, and the cutlery is organised in the drawers.'],
            endNote: 'The result? You do not hear about the technical or logistical problems along the way. At the end, you receive the key to a fully working, clean space that is ready to live in, where all that is left is to bring your personal belongings.' },
        ],
        about: { title: 'What is important to know about implementation', before: ['Our role is to make sure the project is carried into reality correctly and that the elements in the project are not left out or built in the wrong position.', 'Important: there is a line between the designer\'s responsibility and the responsibility of the building teams:'],
          bullets: ['We do not train the building teams in their trade from scratch. Every specialist must know the technology and the correct way to carry out the work they were contracted for.', 'The actual quality of the work belongs to the team that carries it out. We can notice, point out and ask for the correction of anything that does not match the project, but we cannot take over the professional responsibility of the contractor.', 'We do not calculate the quantities of building materials, electrical cables, air-conditioning routes or other elements that belong to the calculations and technical expertise of the specialists on site.'],
          after: ['Example: if we notice that the joint between two flooring materials is made in a different place from the project, we step in and ask for it to be corrected. But the technical execution itself and the quality of the work remain the builder\'s responsibility.', 'Implementation does not mean the designer is permanently on site. We do not stand next to the teams every day to supervise every operation; we step in and check the important stages, that the project is respected, and the situations where our expertise is needed.'] },
        finalTitle: 'What you receive at the end',
        final: ['site visits when we are needed there and communication with the suppliers and builders at any stage and for any problem that comes up;', 'the check of the five stages on site, according to the project: electrics, water supply and drainage, the plasterboard ceiling, the joining of the flooring materials and the bathroom tiling;', 'the price offers, the selection and the orders for the products in the project;', 'showroom visits, where we check in reality how the materials, fabrics, colours and finishes chosen in 3D combine;', 'the coordination of the fitted and upholstered furniture;', 'the purchases and receipt of the materials, fittings and accessories, with any returns or replacements managed;', 'the professional cleaning and the arranging of the space, ready to live in.'],
      },
    },
  },
];

const FROM: Record<Language, string> = { ro: 'de la', ru: 'от', en: 'from' };
export const sqm = (l: Language) => (l === 'ru' ? 'м²' : 'm²');

const euro = (n: number, l: Language) => (l === 'en' ? `€${n}` : `${n}€`);
/** textul mic dinaintea prețului: „de la”; la Full „+ de la” (pachetul ales e explicat în listă) */
export const pricePrefix = (p: PackageData, l: Language): string =>
  p.price === null ? `+ ${FROM[l]}` : p.from ? FROM[l] : '';
/** „10€” */
export const priceAmount = (p: PackageData, l: Language): string => euro(p.price ?? RENOVATION_FROM, l);
/** „de la 10€/m²”, „15€/m²”, „+ de la 10€/m²” */
export const packagePrice = (p: PackageData, l: Language): string =>
  p.price === null
    ? `${{ ro: 'pachet + renovare de la', ru: 'пакет + ремонт от', en: 'package + renovation from' }[l]} ${priceAmount(p, l)}/${sqm(l)}`
    : `${pricePrefix(p, l)} ${priceAmount(p, l)}/${sqm(l)}`.trim();

const WORD: Record<Language, string> = { ro: 'Pachet', ru: 'Пакет', en: 'Package' };
/** eticheta din lista formularelor */
export const packageLabel = (p: PackageData, l: Language): string => {
  const price = packagePrice(p, l);
  return l === 'en' ? `${p.name} ${WORD.en} (${price})` : `${WORD[l]} ${p.name} (${price})`;
};

export const FORM_PACKAGES = PACKAGES.map((p) => ({
  id: p.id,
  category: 'services' as const,
  label: { ro: packageLabel(p, 'ro'), ru: packageLabel(p, 'ru'), en: packageLabel(p, 'en') },
}));

/** „Pachetul Basic II: 15€/m²” (Termeni și condiții) */
export const packageHeading = (p: PackageData, l: Language): string => {
  const price = packagePrice(p, l);
  const name = l === 'ro' ? `Pachetul ${p.name}` : l === 'ru' ? `Пакет ${p.name}` : `${p.name} package`;
  return price ? `${name}: ${price}` : name;
};
