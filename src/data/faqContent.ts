import type { Language } from '../i18n/types';
import type { LegalBlock, LegalPageContent } from './legalContent';
import { canonicalUrl } from '../utils/seo';

/* Pagina „Întrebări frecvente” (2026-11-17), la /intrebari-frecvente, /ru/…, /en/…, cu link în subsol (coloana Legal/Resurse).
   Aspectul: macheta paginilor legale (LegalPage), grupuri (h2) și întrebări ca acordeon (FaqItem), închise implicit; răspunsurile rămân în HTML.
   Sursa de adevăr a întrebărilor: AICI (acordeonul de pe /servicii a fost mutat aici, ca informația să nu se repete).
   Răspunsurile: pachete/prețuri/renovare/curs = ce e publicat pe site; „Colaborare” și „Despre NOMA” = textele trimise
   de Mihaela (2026-11-17). Termenele (3–16 săptămâni, 50/25/25, avans 150 €) sunt ale ei: dacă se schimbă, se schimbă AICI
   și, dacă ajung în contracte, în „Termeni și condiții”. Schema FAQPage e generată din aceleași date (răspunsurile sunt vizibile). */

export const FAQ_PATH = '/intrebari-frecvente';
const PHONE = '+373 62 167 165';

type FaqItem = { question: string; answer: string };
type FaqGroup = { title: string; items: FaqItem[] };

const PRICING_FAQ: Record<Language, FaqItem[]> = {
  ro: [
    {
      question: 'Cât costă un proiect de design interior la NOMA Design?',
      answer: 'Prețurile pornesc de la 17€/m² pentru pachetul Basic, urcă la 28€/m² pentru Tehnic și ajung la 37€/m² pentru Signature. Pentru design exterior, oferta se stabilește individual, în funcție de proiect.',
    },
    {
      question: 'Ce include pachetul NOMA Basic?',
      answer: 'Pachetul acoperă o vizită inițială pe șantier, un plan releveu și un plan de amplasare mobilier, până la planul final de compartimentare. La final primești o variantă de randări 3D, fără modificări ulterioare.',
    },
    {
      question: 'Ce include pachetul NOMA Tehnic?',
      answer: 'Primești un album tehnic complet și 2 variante de amplasare mobilier, plus randări 3D cu câte o modificare pe cameră. Pachetul include și consultanță post-proiect.',
    },
    {
      question: 'Ce include pachetul NOMA Signature?',
      answer: 'Aici intră compartimentările interioare ale mobilierului și supravegherea pe șantier, plus consultanță post-proiect. Ai și 5 vizite în magazine partenere, incluse în pachet.',
    },
    {
      question: 'NOMA Design se ocupă și de design exterior?',
      answer: 'Da, ne ocupăm și de design exterior, fără preț fix afișat. Oferta se stabilește individual, în funcție de proiect.',
    },
  ],
  ru: [
    {
      question: 'Сколько стоит проект дизайна интерьера в NOMA Design?',
      answer: 'Цены начинаются от 17€/м² для пакета Basic, 28€/м² для Tehnic и 37€/м² для Signature. Для дизайна экстерьера стоимость определяется индивидуально, в зависимости от проекта.',
    },
    {
      question: 'Что входит в пакет NOMA Basic?',
      answer: 'Первичный выезд на объект, обмерный план, один план расстановки мебели, финальный план зонирования и один вариант 3D-визуализации, без последующих правок.',
    },
    {
      question: 'Что входит в пакет NOMA Tehnic?',
      answer: 'Полный технический альбом, 2 варианта расстановки мебели, 3D-визуализация с одной правкой на комнату и консультация после проекта.',
    },
    {
      question: 'Что входит в пакет NOMA Signature?',
      answer: 'Внутренняя компоновка мебели, авторский надзор на объекте, консультация после проекта и 5 визитов в магазины-партнёры.',
    },
    {
      question: 'NOMA Design занимается дизайном экстерьера?',
      answer: 'Да, без фиксированной цены, стоимость дизайна экстерьера определяется индивидуально, в зависимости от проекта.',
    },
  ],
  en: [
    {
      question: 'How much does an interior design project cost at NOMA Design?',
      answer: 'Prices start from €17/m² for the Basic package, €28/m² for Tehnic and €37/m² for Signature. For exterior design, the offer is set individually, based on the project.',
    },
    {
      question: 'What does the NOMA Basic package include?',
      answer: 'An initial site visit, a survey plan, one furniture layout plan, a final space-division plan and one round of 3D renders, with no further revisions.',
    },
    {
      question: 'What does the NOMA Tehnic package include?',
      answer: 'A complete technical album, 2 furniture layout options, 3D renders with one revision per room, and post-project consulting.',
    },
    {
      question: 'What does the NOMA Signature package include?',
      answer: 'Interior furniture layout planning, on-site supervision, post-project consulting and 5 visits to partner showrooms.',
    },
    {
      question: 'Does NOMA Design also do exterior design?',
      answer: 'Yes, with no fixed price listed; the offer for exterior design is set individually, based on the project.',
    },
  ],
};

const GROUPS: Record<Language, FaqGroup[]> = {
  ro: [
    { title: 'Pachete și prețuri', items: PRICING_FAQ.ro },
    {
      title: 'Colaborare și proiectare',
      items: [
        { question: 'Cât durează proiectarea unui spațiu?', answer: 'Durata unui proiect de design variază între 3 și 16 săptămâni, în funcție de suprafața spațiului, complexitatea proiectului, pachetul de servicii ales și numărul de modificări solicitate. Termenul de proiectare se stabilește individual pentru fiecare proiect, înainte de începerea colaborării. Aceste termene sunt orientative și nu includ implementarea și renovarea propriu-zisă.' },
        { question: 'Este necesară programarea prealabilă pentru un proiect de design?', answer: 'Da, recomandăm rezervarea unei perioade de proiectare cu minimum o lună înainte de data dorită pentru începerea proiectului. Programarea prealabilă ne permite să organizăm eficient activitatea echipei și să acordăm fiecărui proiect timpul și atenția necesare.' },
        { question: 'Cum se efectuează achitarea proiectului de design?', answer: 'Achitarea proiectului se realizează etapizat, în trei tranșe, în funcție de progresul lucrărilor de proiectare: 50% la începerea proiectului, în etapa efectuării măsurătorilor; 25% după aprobarea conceptului și a randărilor 3D; 25% la finalizarea proiectului, înainte de predarea albumului tehnic. Pentru rezervarea perioadei de proiectare se achită un avans de 150 €, care se deduce din valoarea totală a proiectului.' },
        { question: 'Realizați proiecte și în afara Chișinăului?', answer: 'Da, realizăm proiecte de design atât în Chișinău, cât și în alte localități din Republica Moldova, precum și peste hotarele țării. În funcție de locația proiectului, colaborarea poate avea loc fizic sau online, păstrând același standard de calitate al serviciilor de proiectare.' },
        { question: 'Realizați proiecte de design pentru încăperi individuale?', answer: 'Nu, realizăm proiecte de design pentru spații integrale, nu pentru încăperi separate. Această abordare ne permite să asigurăm coerența stilistică, cromatică și funcțională a întregului spațiu, precum și corelarea tuturor soluțiilor tehnice.' },
        { question: 'Dacă am propria echipă de meșteri, pot opta pentru pachetul FULL NOMA?', answer: 'Nu, pachetul FULL NOMA presupune atât proiectarea, cât și implementarea proiectului cu echipa noastră de meșteri. Această abordare ne permite să asigurăm controlul calității lucrărilor, respectarea soluțiilor tehnice și estetice, precum și buna coordonare a tuturor etapelor de renovare. Dacă dispuneți de propria echipă de meșteri, puteți opta pentru unul dintre pachetele noastre de proiectare, fără servicii de implementare.' },
      ],
    },
    {
      title: 'Renovare la cheie',
      items: [
        { question: 'Ce înseamnă renovarea la cheie la NOMA Design?', answer: 'Echipa NOMA preia întregul proces de renovare și amenajare, de la lucrările de șantier până la mobilier și achiziții, conform proiectului aprobat. Beneficiarul nu trebuie să gestioneze șantierul, furnizorii sau detaliile tehnice.' },
        { question: 'Ce lucrări execută echipa NOMA?', answer: 'Echipa proprie de meșteri execută instalațiile tehnice (rețele electrice, apeduct și canalizare, sisteme de încălzire, climatizare) și construcțiile și finisajele (pereți și tavane din gips-carton, tencuieli, vopsitorie, montaj de pardoseli). Șantierul este supravegheat tehnic permanent, ca execuția să respecte proiectul de design.' },
        { question: 'Cine se ocupă de mobilier?', answer: 'Pentru mobilierul la comandă (bucătării, dressinguri, mobilier de baie, living), echipa gestionează proiectarea tehnică, alegerea materialelor și a feroneriei, producția și montajul. Pentru mobilierul moale (canapele, paturi, fotolii, scaune, elemente textile), coordonează comanda, tapițeria, dimensiunile și livrarea.' },
        { question: 'Cine achiziționează materialele și echipamentele?', answer: 'Achizițiile sunt gestionate de echipa NOMA: materialele de finisaj și de instalații (gresie, faianță, parchet, uși, obiecte sanitare, baterii, corpuri de iluminat), precum și electrocasnicele, saltelele, perdelele, draperiile, covoarele și plasele de țânțari. Se verifică fiecare colet la livrare și se gestionează eventualele retururi.' },
        { question: 'Cât costă renovarea la cheie și în cât timp se realizează?', answer: 'Obiectul, etapele, termenele de execuție, prețul și modalitatea de plată se stabilesc în contractul încheiat cu clientul, în baza proiectului aprobat.' },
      ],
    },
    {
      title: 'Cursul de design interior',
      items: [
        { question: 'Cât costă cursul de design interior NOMA School?', answer: 'Cursul costă 1500 €, care pot fi achitați în 2 sau mai multe tranșe. Rezervarea locului se face cu un avans de 200 €, inclus în preț, nu o sumă adițională.' },
        { question: 'Când începe cursul și cât durează?', answer: 'Seria începe pe 1 februarie 2027 și se încheie pe 11 iunie 2027. Durata este de 4–5 luni, plus 2 luni de lucru individual. Lecțiile live au loc luni și vineri, între orele 17:30 și 19:30.' },
        { question: 'Cursul se desfășoară online sau la sediu?', answer: 'Lecțiile live se desfășoară pe Zoom. Linkul de conectare îl primești pe Telegram înainte de fiecare lecție, iar înregistrarea ți-o trimitem imediat după încheierea ei.' },
        { question: 'Am nevoie de experiență în design interior pentru a face cursul?', answer: 'Nu. Cursul este potrivit pentru începători, dar și pentru persoanele care au mai studiat designul de interior.' },
        { question: 'Ce programe și ce abilități se învață la curs?', answer: 'Lucrezi în AutoCAD, pentru planuri tehnice, și în 3Ds Max, pentru randări și tur virtual 360°. Faci un moodboard complex în Canva și înveți să măsori un spațiu, să comunici cu clientul și să conduci un proiect de la măsurători până la predare.' },
        { question: 'Primesc certificat la finalul cursului?', answer: 'Da. La ultima întâlnire primești certificatul de absolvire, împreună cu feedback individual.' },
        { question: 'Cum mă înscriu la curs?', answer: 'Discutăm detaliile cursului și plata, achiți avansul de 200 € și ești înregistrat la curs, apoi semnăm contractul. Ne poți scrie prin pagina de contact sau la telefon, la ' + PHONE + '.' },
        { question: 'Ce pot face după curs?', answer: 'Poți lucra pe cont propriu (pachet complet de design, doar volum 2D sau doar 3D, doar moodboard, consultanță online sau pe șantier) sau te poți angaja într-o companie, ca vizualizator 3D, proiectant 2D ori designer interior.' },
      ],
    },
    {
      title: 'Despre NOMA Design și contact',
      items: [
        { question: 'Cine este NOMA Design?', answer: 'Suntem NOMA Design, un birou de proiectare din Chișinău, fondat în urmă cu mai bine de trei ani. Ne desfășurăm activitatea într-un sediu generos de 450 m², proiectat și amenajat integral de noi, reprezentativ pentru stilul și viziunea NOMA, unde activăm alături de o echipă numeroasă de specialiști în domeniul designului și proiectării. Realizăm proiecte de design interior și exterior pentru spații rezidențiale și comerciale, atât în Republica Moldova, cât și peste hotarele țării.' },
        { question: 'Unde se află biroul NOMA Design și care este programul?', answer: 'Biroul pentru clienți se află pe Șos. Hîncești 104, Chișinău, iar sediul juridic pe str. Gheorghe Asachi 79/2, of. 20. Programul este de luni până vineri, între orele 9:00 și 18:00.' },
        { question: 'Cum pot contacta NOMA Design?', answer: 'Ne puteți contacta la telefon, la +373 62 167 165 sau +373 68 761 635, la adresa office@noma.md, prin formularul de pe pagina de contact sau pe WhatsApp, Viber, Telegram și Instagram. Vă răspundem în română, rusă și engleză.' },
      ],
    },
  ],
  ru: [
    { title: 'Пакеты и цены', items: PRICING_FAQ.ru },
    {
      title: 'Сотрудничество и проектирование',
      items: [
        { question: 'Сколько длится проектирование пространства?', answer: 'Срок дизайн-проекта составляет от 3 до 16 недель в зависимости от площади помещения, сложности проекта, выбранного пакета услуг и количества запрошенных правок. Срок проектирования определяется индивидуально для каждого проекта до начала сотрудничества. Эти сроки ориентировочные и не включают реализацию и сам ремонт.' },
        { question: 'Нужна ли предварительная запись для дизайн-проекта?', answer: 'Да, мы рекомендуем бронировать период проектирования минимум за месяц до желаемой даты начала проекта. Предварительная запись позволяет нам эффективно организовать работу команды и уделить каждому проекту необходимое время и внимание.' },
        { question: 'Как оплачивается дизайн-проект?', answer: 'Оплата проекта производится поэтапно, в три платежа, в зависимости от хода проектных работ: 50% при начале проекта, на этапе замеров; 25% после утверждения концепции и 3D-визуализаций; 25% по завершении проекта, до передачи технического альбома. Для бронирования периода проектирования вносится аванс 150 €, который вычитается из общей стоимости проекта.' },
        { question: 'Вы выполняете проекты за пределами Кишинёва?', answer: 'Да, мы выполняем дизайн-проекты как в Кишинёве, так и в других населённых пунктах Республики Молдова, а также за рубежом. В зависимости от местоположения проекта сотрудничество может проходить очно или онлайн, с тем же стандартом качества услуг проектирования.' },
        { question: 'Вы делаете дизайн-проекты для отдельных комнат?', answer: 'Нет, мы выполняем дизайн-проекты для пространств целиком, а не для отдельных комнат. Такой подход позволяет обеспечить стилевую, цветовую и функциональную целостность всего пространства, а также согласованность всех технических решений.' },
        { question: 'Если у меня своя бригада мастеров, могу ли я выбрать пакет FULL NOMA?', answer: 'Нет, пакет FULL NOMA предполагает как проектирование, так и реализацию проекта нашей бригадой мастеров. Такой подход позволяет обеспечить контроль качества работ, соблюдение технических и эстетических решений, а также чёткую координацию всех этапов ремонта. Если у вас есть собственная бригада, вы можете выбрать один из наших пакетов проектирования без услуг по реализации.' },
      ],
    },
    {
      title: 'Ремонт под ключ',
      items: [
        { question: 'Что означает ремонт под ключ в NOMA Design?', answer: 'Команда NOMA берёт на себя весь процесс ремонта и обустройства, от строительных работ до мебели и закупок, в соответствии с утверждённым проектом. Заказчику не нужно заниматься объектом, поставщиками и техническими деталями.' },
        { question: 'Какие работы выполняет команда NOMA?', answer: 'Собственная бригада мастеров выполняет инженерные работы (электрика, водопровод и канализация, отопление, кондиционирование) и строительные и отделочные работы (стены и потолки из гипсокартона, штукатурка, покраска, укладка полов). Объект находится под постоянным техническим надзором, чтобы исполнение соответствовало дизайн-проекту.' },
        { question: 'Кто занимается мебелью?', answer: 'Для мебели на заказ (кухни, гардеробные, мебель для ванной, гостиная) команда ведёт техническое проектирование, выбор материалов и фурнитуры, производство и монтаж. Для мягкой мебели (диваны, кровати, кресла, стулья, текстильные элементы) координирует заказ, обивку, размеры и доставку.' },
        { question: 'Кто закупает материалы и оборудование?', answer: 'Закупками занимается команда NOMA: отделочные и инженерные материалы (плитка, керамогранит, паркет, двери, сантехника, смесители, светильники), а также бытовая техника, матрасы, шторы, портьеры, ковры и москитные сетки. Каждая посылка проверяется при доставке, возвраты оформляются командой.' },
        { question: 'Сколько стоит ремонт под ключ и за какое время он выполняется?', answer: 'Предмет, этапы, сроки выполнения, цена и порядок оплаты определяются в договоре, заключённом с клиентом, на основании утверждённого проекта.' },
      ],
    },
    {
      title: 'Курс дизайна интерьера',
      items: [
        { question: 'Сколько стоит курс дизайна интерьера NOMA School?', answer: 'Курс стоит 1500 €, оплатить можно в 2 или более платежа. Место бронируется авансом 200 €, который входит в стоимость и не является дополнительной суммой.' },
        { question: 'Когда начинается курс и сколько длится?', answer: 'Поток начинается 1 февраля 2027 года и заканчивается 11 июня 2027 года. Длительность: 4–5 месяцев, плюс 2 месяца самостоятельной работы. Живые занятия проходят по понедельникам и пятницам, с 17:30 до 19:30.' },
        { question: 'Курс проходит онлайн или в офисе?', answer: 'Живые занятия проходят в Zoom. Ссылку для подключения вы получаете в Telegram перед каждым занятием, а запись мы присылаем сразу после его окончания.' },
        { question: 'Нужен ли опыт в дизайне интерьера, чтобы пройти курс?', answer: 'Нет. Курс подходит новичкам, а также тем, кто уже учился дизайну интерьера.' },
        { question: 'Какие программы и навыки осваиваются на курсе?', answer: 'Вы работаете в AutoCAD над техническими планами и в 3Ds Max над визуализациями и виртуальным туром 360°. Создаёте сложный мудборд в Canva, учитесь правильно измерять помещение, общаться с клиентом и вести проект от замеров до сдачи.' },
        { question: 'Получу ли я сертификат по окончании курса?', answer: 'Да. На последней встрече вы получаете сертификат об окончании курса с индивидуальной обратной связью.' },
        { question: 'Как записаться на курс?', answer: 'Мы обсуждаем детали курса и оплату, вы вносите аванс 200 € и регистрируетесь на курс, затем мы подписываем договор. Написать нам можно через страницу «Контакт» или позвонить по телефону ' + PHONE + '.' },
        { question: 'Чем я смогу заниматься после курса?', answer: 'Вы сможете работать самостоятельно (полный пакет дизайна, только 2D или только 3D, только мудборд, консультации онлайн или на объекте) или устроиться в компанию 3D-визуализатором, проектировщиком 2D или дизайнером интерьера.' },
      ],
    },
    {
      title: 'О NOMA Design и контакты',
      items: [
        { question: 'Кто такая NOMA Design?', answer: 'Мы NOMA Design, проектное бюро из Кишинёва, основанное более трёх лет назад. Мы работаем в просторном офисе площадью 450 м², полностью спроектированном и обустроенном нами, который отражает стиль и видение NOMA, вместе с большой командой специалистов в области дизайна и проектирования. Мы выполняем проекты дизайна интерьера и экстерьера для жилых и коммерческих пространств как в Республике Молдова, так и за рубежом.' },
        { question: 'Где находится офис NOMA Design и какой у него график?', answer: 'Офис для клиентов находится по адресу шос. Хынчешть 104, Кишинёв, а юридический адрес: ул. Георге Асаки 79/2, оф. 20. График работы: с понедельника по пятницу, с 9:00 до 18:00.' },
        { question: 'Как связаться с NOMA Design?', answer: 'Вы можете связаться с нами по телефону +373 62 167 165 или +373 68 761 635, по адресу office@noma.md, через форму на странице «Контакт» или в WhatsApp, Viber, Telegram и Instagram. Мы отвечаем на румынском, русском и английском.' },
      ],
    },
  ],
  en: [
    { title: 'Packages and prices', items: PRICING_FAQ.en },
    {
      title: 'Collaboration and design process',
      items: [
        { question: 'How long does it take to design a space?', answer: 'A design project takes between 3 and 16 weeks, depending on the size of the space, the complexity of the project, the chosen service package and the number of revisions requested. The design timeline is set individually for each project, before the collaboration starts. These timelines are indicative and do not include the actual implementation and renovation.' },
        { question: 'Do I need to book in advance for a design project?', answer: 'Yes, we recommend booking a design slot at least one month before the date you want the project to start. Booking in advance lets us organize the team’s work efficiently and give each project the time and attention it needs.' },
        { question: 'How is the design project paid for?', answer: 'The project is paid in three installments, depending on the progress of the design work: 50% when the project starts, at the measurement stage; 25% after the concept and the 3D renders are approved; 25% when the project is completed, before the technical album is handed over. To book the design slot, a €150 advance is paid, which is deducted from the total value of the project.' },
        { question: 'Do you do projects outside Chisinau?', answer: 'Yes, we do design projects in Chisinau as well as in other localities in the Republic of Moldova, and abroad. Depending on the location of the project, the collaboration can take place in person or online, with the same quality standard for our design services.' },
        { question: 'Do you design individual rooms?', answer: 'No, we design whole spaces, not separate rooms. This approach lets us ensure the stylistic, color and functional coherence of the whole space, and the consistency of all technical solutions.' },
        { question: 'If I have my own team of contractors, can I choose the FULL NOMA package?', answer: 'No, the FULL NOMA package includes both the design and the implementation of the project by our team of contractors. This approach lets us ensure the quality control of the works, compliance with the technical and aesthetic solutions, and good coordination of all renovation stages. If you have your own team of contractors, you can choose one of our design packages, without implementation services.' },
      ],
    },
    {
      title: 'Turnkey renovation',
      items: [
        { question: 'What does turnkey renovation mean at NOMA Design?', answer: 'The NOMA team takes over the whole renovation and fit-out process, from the site works to furniture and purchasing, in line with the approved project. The client does not have to manage the site, the suppliers or the technical details.' },
        { question: 'What works does the NOMA team carry out?', answer: 'The in-house team of contractors carries out the technical installations (electrical networks, water supply and sewage, heating, air conditioning) and the construction and finishing works (plasterboard walls and ceilings, plastering, painting, flooring installation). The site is under constant technical supervision, so that the execution matches the design project.' },
        { question: 'Who takes care of the furniture?', answer: 'For custom furniture (kitchens, dressing rooms, bathroom furniture, living room), the team handles the technical design, the choice of materials and hardware, production and installation. For soft furniture (sofas, beds, armchairs, chairs, textile elements), it coordinates the order, the upholstery, the dimensions and the delivery.' },
        { question: 'Who buys the materials and equipment?', answer: 'Purchasing is handled by the NOMA team: finishing and installation materials (tiles, porcelain stoneware, parquet, doors, sanitary fixtures, faucets, lighting fixtures), as well as appliances, mattresses, curtains, drapes, rugs and insect screens. Each package is checked on delivery and any returns are handled by the team.' },
        { question: 'How much does a turnkey renovation cost and how long does it take?', answer: 'The subject matter, stages, execution deadlines, price and payment method are set in the contract concluded with the client, based on the approved project.' },
      ],
    },
    {
      title: 'The interior design course',
      items: [
        { question: 'How much does the NOMA School interior design course cost?', answer: 'The course costs €1500, payable in 2 or more installments. A place is booked with a €200 advance, which is included in the price and is not an extra sum.' },
        { question: 'When does the course start and how long does it last?', answer: 'The group starts on February 1, 2027 and ends on June 11, 2027. It lasts 4–5 months, plus 2 months of individual work. Live lessons take place on Mondays and Fridays, between 17:30 and 19:30.' },
        { question: 'Is the course online or on site?', answer: 'The live lessons are held on Zoom. You get the joining link on Telegram before each lesson, and we send you the recording right after it ends.' },
        { question: 'Do I need interior design experience to take the course?', answer: 'No. The course suits beginners as well as people who have studied interior design before.' },
        { question: 'Which programs and skills does the course teach?', answer: 'You work in AutoCAD on technical plans and in 3Ds Max on renders and a 360° virtual tour. You build a complex moodboard in Canva and learn to measure a space, communicate with the client and run a project from measurements to handover.' },
        { question: 'Will I get a certificate at the end of the course?', answer: 'Yes. At the last meeting you receive the graduation certificate, together with individual feedback.' },
        { question: 'How do I enroll in the course?', answer: 'We discuss the course details and payment, you pay the €200 advance and are registered for the course, then we sign the contract. You can write to us through the contact page or call ' + PHONE + '.' },
        { question: 'What can I do after the course?', answer: 'You can work on your own (a full design package, only 2D or only 3D, only a moodboard, online or on-site consultancy) or get hired by a company as a 3D visualizer, a 2D draftsperson or an interior designer.' },
      ],
    },
    {
      title: 'About NOMA Design and contact',
      items: [
        { question: 'Who is NOMA Design?', answer: 'We are NOMA Design, a design office from Chisinau, founded more than three years ago. We work in a generous 450 m² office, designed and fitted out entirely by us, representative of NOMA’s style and vision, alongside a large team of specialists in design and project planning. We carry out interior and exterior design projects for residential and commercial spaces, both in the Republic of Moldova and abroad.' },
        { question: 'Where is the NOMA Design office and what are the opening hours?', answer: 'The client office is at 104 Hîncești Highway, Chisinau, and the registered office is at 79/2 Gheorghe Asachi St., office 20. Opening hours are Monday to Friday, 9:00 to 18:00.' },
        { question: 'How can I contact NOMA Design?', answer: 'You can contact us by phone at +373 62 167 165 or +373 68 761 635, at office@noma.md, through the form on the contact page, or on WhatsApp, Viber, Telegram and Instagram. We reply in Romanian, Russian and English.' },
      ],
    },
  ],
};

const META: Record<Language, Pick<LegalPageContent, 'title' | 'seoTitle' | 'seoDescription' | 'updatedLabel' | 'updatedPrefix'> & { contact: string }> = {
  ro: {
    title: 'Întrebări frecvente',
    seoTitle: 'Întrebări frecvente despre design interior | NOMA Design',
    seoDescription: 'Cât costă un proiect de design interior, cât durează, cum se achită, ce înseamnă renovarea la cheie și cum te înscrii la cursul NOMA School: răspunsuri directe.',
    updatedLabel: '17 noiembrie 2026',
    updatedPrefix: 'Ultima actualizare',
    contact: 'Ai altă întrebare? Scrie-ne',
  },
  ru: {
    title: 'Частые вопросы',
    seoTitle: 'Частые вопросы о дизайне интерьера | NOMA Design',
    seoDescription: 'Сколько стоит дизайн-проект интерьера, сколько длится, как оплачивается, что значит ремонт под ключ и как записаться на курс NOMA School: прямые ответы.',
    updatedLabel: '17 ноября 2026',
    updatedPrefix: 'Последнее обновление',
    contact: 'Остались вопросы? Напишите нам',
  },
  en: {
    title: 'Frequently asked questions',
    seoTitle: 'Interior design FAQ: costs, timeline, course | NOMA Design',
    seoDescription: 'How much an interior design project costs, how long it takes, how it is paid, what turnkey renovation means and how to enroll in the course: direct answers.',
    updatedLabel: 'November 17, 2026',
    updatedPrefix: 'Last updated',
    contact: 'Have another question? Write to us',
  },
};

function build(language: Language): LegalPageContent {
  const m = META[language];
  const groups = GROUPS[language];
  const body: LegalBlock[] = [];
  for (const g of groups) {
    body.push({ type: 'h2', text: g.title });
    for (const it of g.items) {
      body.push({ type: 'qa', question: it.question, answer: it.answer });
    }
  }
  body.push({ type: 'link', text: m.contact, path: '/contact' });
  const canonical = canonicalUrl(FAQ_PATH, language);
  return {
    title: m.title,
    seoTitle: m.seoTitle,
    seoDescription: m.seoDescription,
    updatedIso: '2026-11-17',
    updatedLabel: m.updatedLabel,
    updatedPrefix: m.updatedPrefix,
    body,
    jsonLd: [
      {
        '@type': 'FAQPage',
        '@id': `${canonical}#faq`,
        inLanguage: language,
        mainEntity: groups.flatMap((g) =>
          g.items.map((it) => ({ '@type': 'Question', name: it.question, acceptedAnswer: { '@type': 'Answer', text: it.answer } })),
        ),
      },
    ],
  };
}

export const FAQ_CONTENT: Record<Language, LegalPageContent> = { ro: build('ro'), ru: build('ru'), en: build('en') };
