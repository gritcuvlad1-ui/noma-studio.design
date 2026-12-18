import type { Language } from '../i18n/types';
import { PACKAGES, packageHeading } from './packages';
import { FAQ_CONTENT } from './faqContent';
import { DICTIONARY_CONTENT } from './dictionaryContent';
import { PRIVACY_BODY_RU, PRIVACY_BODY_EN, COOKIES_BODY_RU, COOKIES_BODY_EN } from './legalTranslations';

/* Paginile /privacy, /cookies și /terms.
   /privacy și /cookies (2026-11-17): textele sunt cele trimise de avocatul firmei (Ghenadie Borță),
   puse CUVÂNT CU CUVÂNT; nu le reformulez fără acordul lui. Singurele intervenții: cuvintele rupte
   la capăt de rând în Word (ex. „e-\nmail”) au fost lipite, iar la „respectivi.NOMA” am pus spațiul lipsă.
   Versiunea oficială e cea în română; traducerile RU și EN (src/data/legalTranslations.ts, făcute de Claude,
   nevăzute de avocat) au o notă că prevalează româna. Dacă avocatul schimbă textul, se schimbă în toate 3.
   /terms (2026-11-17): fapte de pe site + clauze de cadru în vocea avocatului, neaprobate de el (vezi comentariul de la secțiunea TERMS).
   La orice actualizare schimbă `updatedIso`/`updatedLabel` și `lastmod` în public/sitemap.xml. */

export type LegalBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'qa'; question: string; answer: string }
  | { type: 'ul'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'link'; text: string; path: string; /** adresă fără prefix de limbă (pagină doar în română) */ plain?: boolean }
  | { type: 'note'; text: string };

export type LegalPageContent = {
  title: string;
  seoTitle: string;
  seoDescription: string;
  updatedIso: string;
  updatedLabel: string;
  updatedPrefix: string;
  /** limba în care e scris corpul, când diferă de limba paginii (se pune `lang` pe corp) */
  bodyLang?: Language;
  /** noduri JSON-LD adăugate în @graph-ul paginii (ex. FAQPage) */
  jsonLd?: Record<string, any>[];
  body: LegalBlock[];
};

export type LegalKind = 'privacy' | 'terms' | 'cookies' | 'intrebari-frecvente' | 'dictionar';

const PHONE = '+373 62 167 165';
const LAW_ISO = '2026-11-17';

/* ───────────────────────── PRIVACY (text avocat) ───────────────────────── */

const PRIVACY_BODY_RO: LegalBlock[] = [
  { type: 'p', text: '„NOMA DESIGN” S.R.L.' },

  { type: 'h2', text: '1. Informații generale' },
  { type: 'p', text: 'Prezenta Politică de confidențialitate descrie modul în care „NOMA DESIGN” S.R.L. colectează, utilizează, stochează și protejează datele cu caracter personal ale persoanelor care accesează site-ul www.noma.md, solicită informații despre serviciile oferite, solicită o ofertă, se înscriu la cursurile organizate sau interacționează cu societatea prin intermediul canalelor sale de comunicare.' },
  { type: 'p', text: '„NOMA DESIGN” S.R.L. (în continuare „NOMA” sau „Operatorul”), IDNO 1026023147756, cu sediul juridic în mun. Chișinău, str. Gheorghe Asachi 79/2, of. 20, Republica Moldova, este operatorul datelor cu caracter personal prelucrate în scopurile descrise în prezenta politică.' },
  { type: 'p', text: 'Pentru orice întrebări sau solicitări privind prelucrarea datelor cu caracter personal, ne puteți contacta la:' },
  { type: 'ul', items: ['E-mail: office@noma.md', `Telefon: ${PHONE}`, 'Adresa: mun. Chișinău, str. Gheorghe Asachi 79/2, of. 20.'] },
  { type: 'p', text: 'Prelucrarea datelor cu caracter personal se realizează în conformitate cu Legea nr. 195/2024 privind protecția datelor cu caracter personal și celelalte acte normative aplicabile.' },

  { type: 'h2', text: '2. Ce categorii de date cu caracter personal prelucrăm' },
  { type: 'p', text: 'În funcție de interacțiunea dumneavoastră cu NOMA, putem prelucra următoarele categorii de date:' },
  { type: 'h3', text: 'a) Date furnizate prin formularul de contact:' },
  { type: 'ul', items: ['numele și prenumele;', 'adresa de e-mail;', 'numărul de telefon;', 'conținutul mesajului transmis;', 'serviciul, pachetul sau cursul pentru care solicitați informații;', 'fotografii sau alte fișiere atașate formularului.'] },
  { type: 'h3', text: 'b) Date aferente relației contractuale:' },
  { type: 'ul', items: ['date de identificare și contact;', 'date necesare întocmirii și executării contractelor;', 'informații privind proiectul solicitat și caracteristicile acestuia;', 'informații privind facturarea și efectuarea plăților;', 'corespondența și documentele aferente colaborării.'] },
  { type: 'h3', text: 'c) Date aferente înscrierii la cursuri:' },
  { type: 'ul', items: ['date de identificare și contact;', 'informații privind înscrierea și participarea;', 'date privind plățile;', 'comunicările și materialele transmise în cadrul cursului.'] },
  { type: 'h3', text: 'd) Date colectate automat prin intermediul site-ului:' },
  { type: 'ul', items: ['adresa IP;', 'informații despre dispozitiv și browser;', 'data și ora accesării site-ului;', 'paginile accesate;', 'informații privind interacțiunea cu site-ul, în măsura în care a fost acordat consimțământul pentru instrumentele de analiză.'] },
  { type: 'h3', text: 'e) Date obținute prin intermediul canalelor de comunicare:' },
  { type: 'p', text: 'În cazul în care ne contactați prin WhatsApp, Viber, Telegram, Instagram, Facebook sau alte canale de comunicare, putem prelucra numele de utilizator, numărul de telefon, adresa de e-mail, conținutul mesajelor și alte informații pe care ni le transmiteți voluntar.' },
  { type: 'p', text: 'Nu solicităm în mod obișnuit categorii speciale de date cu caracter personal. Vă rugăm să nu transmiteți asemenea date decât dacă sunt strict necesare și există un temei legal pentru prelucrarea lor.' },

  { type: 'h2', text: '3. Scopurile și temeiurile juridice ale prelucrării' },
  { type: 'p', text: 'Datele cu caracter personal sunt prelucrate numai în scopuri determinate, explicite și legitime, după cum urmează:' },
  {
    type: 'table',
    head: ['Scopul prelucrării', 'Temeiul juridic: Legea nr. 195/2024'],
    rows: [
      ['Examinarea solicitărilor și furnizarea ofertelor', 'Art. 6 alin. (1) lit. b)'],
      ['Programarea consultațiilor și comunicarea cu potențialii clienți', 'Art. 6 alin. (1) lit. b)'],
      ['Încheierea și executarea contractelor', 'Art. 6 alin. (1) lit. b)'],
      ['Organizarea și desfășurarea cursurilor', 'Art. 6 alin. (1) lit. b)'],
      ['Respectarea obligațiilor contabile și fiscale', 'Art. 6 alin. (1) lit. c)'],
      ['Asigurarea securității și funcționării site-ului', 'Art. 6 alin. (1) lit. f), după caz'],
      ['Analiza traficului și a modului de utilizare a site-ului prin Google Analytics', 'Art. 6 alin. (1) lit. a), pe baza consimțământului'],
    ],
  },
  { type: 'p', text: 'În cazul prelucrărilor bazate pe interesul legitim, NOMA va asigura că interesele sale nu prevalează asupra drepturilor și libertăților fundamentale ale persoanelor vizate.' },
  { type: 'p', text: 'Consimțământul, atunci când este temeiul juridic aplicabil, trebuie să fie liber exprimat, specific, informat și lipsit de ambiguitate. Acesta poate fi retras în orice moment, fără a afecta legalitatea prelucrării efectuate anterior retragerii.' },

  { type: 'h2', text: '4. Caracterul obligatoriu sau facultativ al furnizării datelor' },
  { type: 'p', text: 'Furnizarea datelor solicitate prin formularele de contact este, în general, voluntară. Totuși, anumite informații, precum numele, numărul de telefon sau adresa de e-mail, pot fi necesare pentru a putea răspunde solicitării dumneavoastră.' },
  { type: 'p', text: 'În cazul în care nu furnizați datele strict necesare, este posibil să nu putem examina solicitarea, să vă transmitem o ofertă sau să inițiem colaborarea.' },

  { type: 'h2', text: '5. Destinatarii datelor cu caracter personal' },
  { type: 'p', text: 'Datele cu caracter personal pot fi accesate, în limita atribuțiilor și necesităților, de către:' },
  { type: 'ul', items: ['personalul și colaboratorii autorizați ai NOMA;', 'furnizorii de servicii de găzduire și mentenanță a site-ului;', 'furnizorii de servicii de transmitere și administrare a mesajelor electronice;', 'furnizorii serviciilor de analiză a traficului web, în cazul acordării consimțământului;', 'furnizorii platformelor de comunicare utilizate în relația cu clienții și cursanții;', 'prestatorii de servicii contabile, juridice și alte servicii profesionale, în măsura necesară;', 'autoritățile publice, în cazurile prevăzute de lege.'] },
  { type: 'p', text: 'NOMA nu comercializează și nu vinde datele cu caracter personal către terți. Furnizorii care prelucrează date în numele NOMA vor fi contractați în condițiile legislației aplicabile privind protecția datelor cu caracter personal, inclusiv prin stabilirea obligațiilor de confidențialitate și securitate.' },

  { type: 'h2', text: '6. Transferul datelor în afara Republicii Moldova' },
  { type: 'p', text: 'Întrucât anumite servicii tehnologice utilizate pentru funcționarea site-ului și comunicarea cu utilizatorii pot fi furnizate de companii internaționale, datele cu caracter personal pot fi prelucrate sau transferate în afara Republicii Moldova.' },
  { type: 'p', text: 'Orice asemenea transfer va fi efectuat cu respectarea condițiilor prevăzute de Legea nr. 195/2024, inclusiv prin existența unei decizii privind caracterul adecvat al nivelului de protecție sau prin utilizarea garanțiilor corespunzătoare prevăzute de lege. Persoanele vizate pot solicita informații suplimentare privind transferurile internaționale și garanțiile aplicate.' },

  { type: 'h2', text: '7. Perioada de păstrare a datelor' },
  { type: 'p', text: 'NOMA păstrează datele cu caracter personal numai pentru perioada necesară îndeplinirii scopurilor pentru care acestea au fost colectate sau pentru perioada impusă de obligațiile legale.' },
  { type: 'p', text: 'În principiu, se aplică următoarele criterii:' },
  { type: 'ul', items: ['Solicitările de ofertă și consultație care nu conduc la încheierea unui contract: până la 12 luni de la ultima comunicare relevantă;', 'Datele aferente relațiilor contractuale: pe durata executării contractului și ulterior, timp de 3 ani de la încetarea relațiilor contractuale;', 'Documentele contabile și fiscale: pe perioada prevăzută de legislația contabilă și fiscală;', 'Datele privind participarea la cursuri: pe durata desfășurării cursului și ulterior, în măsura necesară pentru gestionarea obligațiilor contractuale și legale;', 'Datele utilizate pentru comunicări comerciale: până la retragerea consimțământului sau exercitarea dreptului de opoziție, după caz;', 'Datele colectate prin Google Analytics: conform perioadei de păstrare configurate în serviciul respectiv și informațiilor din Politica privind cookie-urile.'] },
  { type: 'p', text: 'La expirarea perioadelor aplicabile, datele vor fi șterse sau anonimizate, cu excepția situațiilor în care păstrarea lor este necesară în temeiul unei obligații legale ori pentru apărarea unui drept în instanță.' },

  { type: 'h2', text: '8. Drepturile persoanelor vizate' },
  { type: 'p', text: 'În condițiile și limitele prevăzute de Legea nr. 195/2024, beneficiați de următoarele drepturi:' },
  { type: 'ul', items: ['dreptul de a fi informat cu privire la prelucrarea datelor;', 'dreptul de acces la datele cu caracter personal;', 'dreptul la rectificarea datelor inexacte sau incomplete;', 'dreptul la ștergerea datelor, în condițiile legii;', 'dreptul la restricționarea prelucrării;', 'dreptul la portabilitatea datelor, atunci când sunt îndeplinite condițiile legale;', 'dreptul de a vă opune prelucrării, în cazurile prevăzute de lege;', 'dreptul de a retrage consimțământul, atunci când prelucrarea se bazează pe acesta;', 'dreptul de a nu face obiectul unei decizii individuale automatizate, inclusiv crearea de profiluri, în condițiile legii;', 'dreptul de a depune o plângere la Centrul Național pentru Protecția Datelor cu Caracter Personal al Republicii Moldova.'] },
  { type: 'p', text: 'Pentru exercitarea drepturilor, ne puteți transmite o solicitare la adresa office@noma.md. NOMA va examina solicitarea și va comunica răspunsul în termenul prevăzut de legislația aplicabilă, de regulă în termen de o lună de la primirea cererii. În cazurile prevăzute de lege, termenul poate fi prelungit.' },
  { type: 'p', text: 'Pentru protejarea datelor, NOMA poate solicita informații suplimentare rezonabile pentru verificarea identității solicitantului. Dacă apreciați că drepturile dumneavoastră nu au fost respectate, aveți dreptul să depuneți o plângere la Centrul Național pentru Protecția Datelor cu Caracter Personal al Republicii Moldova.' },
  { type: 'p', text: 'Datele de contact ale Centrului Național pentru Protecția Datelor cu Caracter Personal sunt: mun. Chișinău, str. Serghei Lazo, 48, tel: (022) 820 801, e-mail: centru@datepersonale.md, web: datepersonale.md' },

  { type: 'h2', text: '9. Securitatea datelor' },
  { type: 'p', text: 'NOMA aplică măsuri tehnice și organizatorice adecvate pentru protejarea datelor cu caracter personal împotriva accesului neautorizat, pierderii, distrugerii, modificării sau divulgării neautorizate.' },
  { type: 'p', text: 'Aceste măsuri includ, după caz, controlul accesului la date, protejarea conturilor și sistemelor informatice, gestionarea drepturilor de acces ale personalului și colaboratorilor, precum și măsuri de securitate aplicate de furnizorii de servicii.' },
  { type: 'p', text: 'În cazul producerii unui incident de securitate care afectează datele cu caracter personal, NOMA va acționa în conformitate cu obligațiile de notificare și informare prevăzute de legislația aplicabilă.' },

  { type: 'h2', text: '10. Cookie-uri și tehnologii similare' },
  { type: 'p', text: 'Site-ul www.noma.md utilizează cookie-uri și tehnologii similare pentru asigurarea funcționării acestuia, memorarea preferințelor utilizatorilor și, în cazul acordării consimțământului, analiza traficului și a interacțiunilor cu site-ul.' },
  { type: 'p', text: 'Informații detaliate despre categoriile de cookie-uri, scopurile utilizării și modalitățile de gestionare a consimțământului sunt disponibile în Politica privind cookie-urile, publicată separat pe site.' },

  { type: 'h2', text: '11. Comunicarea prin platforme externe' },
  { type: 'p', text: 'În cazul în care alegeți să comunicați cu NOMA prin WhatsApp, Viber, Telegram, Instagram, Facebook sau alte platforme externe, prelucrarea anumitor date poate fi supusă și politicilor de confidențialitate ale furnizorilor respectivi. NOMA nu controlează în totalitate modul în care aceste platforme prelucrează datele utilizatorilor și recomandă consultarea politicilor proprii ale acestora.' },

  { type: 'h2', text: '12. Modificarea politicii' },
  { type: 'p', text: 'NOMA își rezervă dreptul de a actualiza prezenta Politică de confidențialitate atunci când intervin modificări legislative, tehnologice sau operaționale care influențează modul de prelucrare a datelor cu caracter personal.' },
  { type: 'p', text: 'Versiunea actualizată va fi publicată pe site-ul www.noma.md, împreună cu data ultimei modificări.' },

  { type: 'p', text: '„NOMA DESIGN” S.R.L.' },
  { type: 'p', text: `office@noma.md\n${PHONE}` },
];

/* ───────────────────────── COOKIE-URI (text avocat) ───────────────────────── */

const COOKIES_BODY_RO: LegalBlock[] = [
  { type: 'p', text: '„NOMA DESIGN” S.R.L.' },

  { type: 'h2', text: '1. Ce sunt cookie-urile?' },
  { type: 'p', text: 'Cookie-urile sunt fișiere de mici dimensiuni, formate din litere și cifre, care sunt stocate pe dispozitivul utilizatorului atunci când acesta accesează un site web. Acestea permit recunoașterea dispozitivului la vizitele ulterioare, memorarea anumitor preferințe și asigurarea funcționării corespunzătoare a site-ului. Pe lângă cookie-uri, site-ul poate utiliza tehnologii similare, precum stocarea locală în browser (local storage) sau identificatori online.' },

  { type: 'h2', text: '2. Cine utilizează cookie-urile?' },
  { type: 'p', text: 'Site-ul www.noma.md este administrat de „NOMA DESIGN” S.R.L., IDNO 1026023147756, cu sediul în mun. Chișinău, str. Gheorghe Asachi 79/2, of. 20, Republica Moldova.' },
  { type: 'p', text: 'Pentru întrebări privind utilizarea cookie-urilor ne puteți contacta la:' },
  { type: 'ul', items: ['E-mail: office@noma.md', `Telefon: ${PHONE}`] },

  { type: 'h2', text: '3. Ce categorii de cookie-uri utilizăm?' },
  { type: 'p', text: 'În funcție de scopul utilizării, cookie-urile pot fi clasificate în următoarele categorii:' },
  { type: 'h3', text: '3.1. Cookie-uri strict necesare' },
  { type: 'p', text: 'Aceste cookie-uri sunt necesare pentru funcționarea tehnică a site-ului și pentru furnizarea serviciilor solicitate de utilizator. Ele pot asigura:' },
  { type: 'ul', items: ['funcționarea și securitatea site-ului;', 'memorarea preferințelor privind utilizarea cookie-urilor;', 'păstrarea limbii selectate;', 'funcționarea formularelor și a altor elemente tehnice.'] },
  { type: 'p', text: 'Cookie-urile strict necesare nu necesită consimțământul utilizatorului, în măsura în care sunt utilizate exclusiv pentru scopurile tehnice necesare.' },
  /* 2026-12-08: inventar MĂSURAT pe noma.md într-un browser curat (înainte de alegere: zero cookie-uri și zero stocare; după „Accept”: _ga și
     _ga_LS3F3W1WJY, 400 de zile în Chrome; pe /curs: AWSALBCORS de la kuula.co, 7 zile). Frazele de introducere și tabelele adăugate NU sunt
     din textul avocatului: de confirmat cu el. La orice serviciu nou se remăsoară (skill /juridic). */
  { type: 'p', text: 'La data ultimei actualizări, site-ul nu plasează cookie-uri strict necesare. Pentru aceleași scopuri tehnice folosește stocarea locală a browserului, o tehnologie similară cookie-urilor, în care sunt păstrate următoarele înregistrări:' },
  {
    type: 'table',
    head: ['Denumire', 'Tip', 'Scop', 'Durată'],
    rows: [
      ['noma-analytics-consent', 'Stocare locală', 'Memorarea alegerii făcute în bannerul de cookie-uri (acceptat sau refuzat)', 'Până la ștergerea de către utilizator'],
      ['noma-lang', 'Stocare locală', 'Păstrarea limbii selectate', 'Până la ștergerea de către utilizator'],
      ['noma:leave', 'Stocare de sesiune', 'Reținerea paginii și a poziției din care utilizatorul a plecat, pentru întoarcerea în același loc', 'Până la închiderea filei'],
      ['noma:origin', 'Stocare de sesiune', 'Reținerea paginii din care a fost deschis un proiect, pentru butonul de întoarcere', 'Până la închiderea filei'],
      ['noma:list-return', 'Stocare de sesiune', 'Reținerea proiectului deschis din listă, pentru întoarcerea la același card', 'Până la închiderea filei'],
    ],
  },
  { type: 'h3', text: '3.2. Cookie-uri analitice și de performanță' },
  { type: 'p', text: 'Cu acordul utilizatorului, „NOMA DESIGN” S.R.L. utilizează Google Analytics pentru a analiza modul în care vizitatorii interacționează cu site-ul.' },
  { type: 'p', text: 'Acest instrument permite obținerea unor informații statistice privind:' },
  { type: 'ul', items: ['numărul de vizitatori;', 'sursele din care provin vizitatorii;', 'paginile accesate;', 'durata și frecvența vizitelor;', 'interacțiunile cu elementele site-ului;', 'utilizarea formularelor și accesarea canalelor de contact.'] },
  { type: 'p', text: 'Prin intermediul Google Analytics nu se urmărește colectarea directă a numelui, adresei de e-mail, numărului de telefon sau conținutului mesajelor transmise prin formularul de contact.' },
  { type: 'p', text: 'Cookie-urile analitice sunt activate numai după exprimarea consimțământului prin intermediul bannerului de cookie-uri.' },
  { type: 'h3', text: '3.3. Cookie-uri de marketing și publicitate' },
  { type: 'p', text: 'În prezent, „NOMA DESIGN” S.R.L. nu utilizează cookie-uri de marketing sau publicitate pentru profilarea utilizatorilor și afișarea reclamelor personalizate prin intermediul site-ului. În cazul introducerii unor asemenea instrumente, politica va fi actualizată, iar consimțământul utilizatorilor va fi solicitat înainte de activarea acestora.' },

  { type: 'h2', text: '4. Cookie-urile utilizate de Google Analytics' },
  { type: 'p', text: 'În cadrul instrumentului Google Analytics pot fi utilizate următoarele cookie-uri:' },
  {
    type: 'table',
    head: ['Denumire', 'Scop', 'Durată indicată'],
    rows: [
      ['_ga', 'Distingerea utilizatorilor în scopuri statistice', 'Până la 2 ani'],
      ['_ga_LS3F3W1WJY', 'Păstrarea informațiilor privind sesiunea și măsurarea interacțiunilor', 'Până la 2 ani'],
    ],
  },
  { type: 'p', text: 'Durata efectivă poate depinde de configurarea serviciului și de setările browserului utilizatorului.' },
  { type: 'p', text: 'Google Analytics este furnizat de Google LLC și/sau de entitățile sale afiliate, în conformitate cu condițiile aplicabile serviciului. Informații suplimentare despre modul în care Google utilizează datele pot fi consultate în documentația și politica de confidențialitate Google.' },

  { type: 'h2', text: '5. Cookie-uri și resurse furnizate de terți' },
  { type: 'p', text: 'Site-ul poate utiliza servicii furnizate de terți, necesare pentru funcționarea și îmbunătățirea acestuia. Printre acestea se pot regăsi:' },
  { type: 'ul', items: ['Vercel – furnizor de servicii de găzduire și infrastructură tehnică;', 'Google Analytics – instrument de analiză a traficului, activat numai după acordarea consimțământului;', 'Google Fonts – serviciu utilizat pentru încărcarea fonturilor site-ului.'] },
  { type: 'p', text: 'Pagina noma.md/curs afișează un tur virtual furnizat de Kuula (kuula.co). La încărcarea turului, furnizorul plasează următorul cookie:' },
  {
    type: 'table',
    head: ['Denumire', 'Furnizor', 'Scop', 'Durată indicată'],
    rows: [
      ['AWSALBCORS', 'kuula.co', 'Distribuirea cererilor între serverele furnizorului turului virtual', '7 zile'],
    ],
  },
  { type: 'p', text: 'Încărcarea unor resurse externe poate determina transmiterea anumitor informații tehnice, precum adresa IP, către furnizorii respectivi, chiar dacă acestea nu reprezintă cookie-uri. Prelucrarea datelor de către furnizorii terți este supusă și propriilor politici de confidențialitate și condiții de utilizare.' },

  { type: 'h2', text: '6. Cum vă exprimați sau retrageți consimțământul?' },
  { type: 'p', text: 'La prima accesare a site-ului, utilizatorului îi este prezentat un banner prin care poate accepta sau refuza utilizarea cookie-urilor care nu sunt strict necesare. Utilizatorul are posibilitatea:' },
  { type: 'ul', items: ['să accepte utilizarea cookie-urilor analitice;', 'să refuze cookie-urile care nu sunt strict necesare;', 'să își modifice ulterior preferințele.'] },
  { type: 'p', text: 'Refuzul cookie-urilor analitice nu afectează accesul la conținutul și funcționalitățile esențiale ale site-ului. Consimțământul poate fi retras sau modificat în orice moment prin accesarea opțiunii „Setări cookie”, disponibilă în subsolul site-ului. Retragerea consimțământului nu afectează legalitatea utilizării cookie-urilor înainte de momentul retragerii.' },

  { type: 'h2', text: '7. Gestionarea cookie-urilor prin intermediul browserului' },
  { type: 'p', text: 'Pe lângă instrumentul de gestionare disponibil pe site, utilizatorii pot configura browserul pentru a bloca sau șterge cookie-urile. Instrucțiunile privind gestionarea cookie-urilor pot fi consultate în secțiunea de ajutor a browserului utilizat.' },
  { type: 'p', text: 'Dezactivarea anumitor cookie-uri poate afecta funcționarea unor componente ale site-ului.' },

  { type: 'h2', text: '8. Perioada de păstrare' },
  { type: 'p', text: 'Cookie-urile sunt păstrate pe dispozitivul utilizatorului pentru perioada stabilită de fiecare cookie sau până la ștergerea acestora de către utilizator. Informațiile statistice agregate, colectate prin intermediul serviciului Google Analytics, sunt păstrate pe serverele Google pentru o perioadă de 14 luni, după care sunt șterse automat.' },

  { type: 'h2', text: '9. Dispoziții finale' },
  { type: 'p', text: '„NOMA DESIGN” S.R.L. poate modifica prezenta Politică privind cookie-urile în cazul schimbării tehnologiilor utilizate, al introducerii unor noi servicii sau al modificării cadrului normativ aplicabil.' },
  { type: 'p', text: 'Versiunea actualizată va fi publicată pe site-ul www.noma.md.' },
  { type: 'p', text: 'Pentru mai multe informații despre modul în care protejăm datele cu caracter personal și despre drepturile dumneavoastră (dreptul de acces, ștergere, restricționare etc.), vă rugăm să consultați Politica de Confidențialitate publicată pe site-ul www.noma.md.' },

  { type: 'p', text: 'NOMA DESIGN S.R.L.' },
  { type: 'p', text: `office@noma.md\n${PHONE}` },
];

/* Pe /ru și /en: traducerea (legalTranslations.ts, fără verificare juridică) cu o notă că prevalează româna. */
const TRANSLATION_NOTE: Record<'ru' | 'en', string> = {
  ru: 'Это перевод с румынского языка. В случае расхождений приоритет имеет румынская версия документа.',
  en: 'This is a translation from Romanian. If there is any difference, the Romanian version of the document prevails.',
};

const withNote = (lang: 'ru' | 'en', body: LegalBlock[]): LegalBlock[] => [{ type: 'note', text: TRANSLATION_NOTE[lang] }, ...body];

const PRIVACY_RO: LegalPageContent = {
  title: 'Politica de confidențialitate',
  seoTitle: 'Politica de confidențialitate | NOMA Design',
  seoDescription:
    'Ce date personale prelucrează NOMA DESIGN S.R.L., în ce scopuri și pe ce temei, cât timp le păstrează și ce drepturi ai conform Legii nr. 195/2024.',
  updatedIso: LAW_ISO,
  updatedLabel: '17 noiembrie 2026',
  updatedPrefix: 'Ultima actualizare',
  body: PRIVACY_BODY_RO,
};

const PRIVACY_RU: LegalPageContent = {
  title: 'Политика конфиденциальности',
  seoTitle: 'Политика конфиденциальности | NOMA Design',
  seoDescription:
    'Какие персональные данные обрабатывает NOMA DESIGN S.R.L., для чего, на каком основании, как долго хранит и какие права вы имеете по Закону № 195/2024.',
  updatedIso: LAW_ISO,
  updatedLabel: '17 ноября 2026',
  updatedPrefix: 'Последнее обновление',
  body: withNote('ru', PRIVACY_BODY_RU),
};

const PRIVACY_EN: LegalPageContent = {
  title: 'Privacy policy',
  seoTitle: 'Privacy policy | NOMA Design',
  seoDescription:
    'What personal data NOMA DESIGN S.R.L. processes, for what purposes and on what basis, how long it keeps it and what rights you have under Law no. 195/2024.',
  updatedIso: LAW_ISO,
  updatedLabel: 'November 17, 2026',
  updatedPrefix: 'Last updated',
  body: withNote('en', PRIVACY_BODY_EN),
};

/* inventarul de cookie-uri a fost completat pe 2026-12-08 (măsurat pe site-ul live); textul avocatului rămâne cel din 17 noiembrie */
const COOKIES_ISO = '2026-12-08';

const COOKIES_RO: LegalPageContent = {
  title: 'Politica privind cookie-urile',
  seoTitle: 'Politica privind cookie-urile | NOMA Design',
  seoDescription:
    'Ce cookie-uri folosește site-ul noma.md, în ce scop, cât timp rămân în browser și cum îți dai sau îți retragi acordul pentru cele analitice.',
  updatedIso: COOKIES_ISO,
  updatedLabel: '8 decembrie 2026',
  updatedPrefix: 'Ultima actualizare',
  body: COOKIES_BODY_RO,
};

const COOKIES_RU: LegalPageContent = {
  title: 'Политика использования cookie',
  seoTitle: 'Политика использования cookie | NOMA Design',
  seoDescription:
    'Какие файлы cookie использует сайт noma.md, для чего, как долго они хранятся в браузере и как дать или отозвать согласие на аналитические cookie.',
  updatedIso: COOKIES_ISO,
  updatedLabel: '8 декабря 2026',
  updatedPrefix: 'Последнее обновление',
  body: withNote('ru', COOKIES_BODY_RU),
};

const COOKIES_EN: LegalPageContent = {
  title: 'Cookie policy',
  seoTitle: 'Cookie policy | NOMA Design',
  seoDescription:
    'Which cookies the noma.md site uses, for what purpose, how long they stay in your browser and how you give or withdraw consent for analytics cookies.',
  updatedIso: COOKIES_ISO,
  updatedLabel: 'December 8, 2026',
  updatedPrefix: 'Last updated',
  body: withNote('en', COOKIES_BODY_EN),
};

/* ───────────────────────── TERMS (2026-11-17: structură și ton ca ale textelor avocatului) ─────────────────────────
   Faptele (pachete, prețuri, curs, renovare) sunt cele publicate pe site. Clauzele „de cadru” (caracter informativ,
   proprietate intelectuală, utilizare, limitarea răspunderii, legea aplicabilă, modificare) sunt redactări standard,
   scrise în vocea avocatului, DAR NEAPROBATE de el: de arătat avocatului înainte de a le considera definitive
   (în special §5, §9 și §11). Nu am inventat termene de execuție, condiții de plată sau de anulare/rambursare:
   textul trimite la contractul scris, unde se stabilesc. */

/* pachetele din secțiunea 3: aceeași sursă ca /servicii (data/packages.ts) */
const packageBlocks = (l: Language): LegalBlock[] =>
  PACKAGES.flatMap((p, i): LegalBlock[] => [
    { type: 'h3', text: `${'abcdef'[i]}) ${packageHeading(p, l)}` },
    { type: 'ul', items: p.features[l].map((f, n, a) => f + (n === a.length - 1 ? '.' : ';')) },
  ]);

const TERMS_BODY_RO: LegalBlock[] = [
  { type: 'p', text: '„NOMA DESIGN” S.R.L.' },

  { type: 'h2', text: '1. Informații generale' },
  { type: 'p', text: 'Prezenții Termeni și condiții reglementează accesarea și utilizarea site-ului www.noma.md, precum și informațiile publicate pe acesta cu privire la serviciile prestate de „NOMA DESIGN” S.R.L.' },
  { type: 'p', text: '„NOMA DESIGN” S.R.L. (în continuare „NOMA”), IDNO 1026023147756, cu sediul juridic în mun. Chișinău, str. Gheorghe Asachi 79/2, of. 20, Republica Moldova, administrează site-ul www.noma.md. Ne puteți contacta la:' },
  { type: 'ul', items: ['E-mail: office@noma.md', `Telefon: ${PHONE}`, 'Sediul juridic: mun. Chișinău, str. Gheorghe Asachi 79/2, of. 20;', 'Biroul pentru clienți: mun. Chișinău, Șos. Hîncești 104.'] },
  { type: 'p', text: 'Prin accesarea și utilizarea site-ului, utilizatorul confirmă că a luat cunoștință de prezenții Termeni și condiții. Dacă nu sunteți de acord cu aceștia, vă rugăm să nu utilizați site-ul.' },

  { type: 'h2', text: '2. Serviciile prezentate pe site' },
  { type: 'p', text: 'Pe site sunt prezentate următoarele servicii:' },
  { type: 'ul', items: ['design interior;', 'design exterior;', 'renovare la cheie;', 'cursul avansat de design interior.'] },
  { type: 'p', text: 'Informațiile despre servicii, prețuri și condiții sunt cele afișate, la data accesării, pe paginile „Servicii” și „Renovare” și pe pagina cursului.' },

  { type: 'h2', text: '3. Design interior: pachete și prețuri' },
  { type: 'p', text: 'Prețurile sunt exprimate în euro, pe metru pătrat (€/m²). Pachetele diferă prin nivelul de detaliu tehnic și prin volumul de consultanță inclus.' },
  ...packageBlocks('ro'),
  { type: 'p', text: 'Pentru design exterior nu este afișat un preț. Oferta se stabilește individual, în funcție de caracteristicile proiectului. Pentru o ofertă, ne puteți contacta prin butonul „Programează o consultație” de pe pagina „Servicii” sau prin pagina „Contact”.' },

  { type: 'h2', text: '4. Renovarea la cheie' },
  { type: 'p', text: 'Serviciul de renovare la cheie constă în coordonarea întregului proces de renovare și amenajare, în conformitate cu proiectul de design aprobat de client. Potrivit informațiilor publicate pe site, serviciul poate include:' },
  { type: 'ul', items: ['executarea lucrărilor de instalații tehnice, de construcții și de finisaje de către echipa NOMA;', 'supravegherea tehnică a șantierului și verificarea conformității execuției cu proiectul;', 'proiectarea tehnică, producerea și montajul mobilierului la comandă, precum și coordonarea comenzii mobilierului moale;', 'achiziționarea, recepția și livrarea materialelor de finisaj și de instalații, a echipamentelor și a accesoriilor necesare.'] },
  { type: 'p', text: 'Obiectul, etapele, termenele de execuție, prețul și modalitatea de plată se stabilesc în contractul încheiat cu clientul, în baza proiectului aprobat.' },

  { type: 'h2', text: '5. Caracterul informativ al informațiilor publicate' },
  { type: 'p', text: 'Informațiile publicate pe site au caracter informativ și nu constituie ofertă publică. Raporturile dintre NOMA și client se nasc numai prin contractul încheiat în formă scrisă, în care se stabilesc obiectul, prețul, termenele și condițiile de plată.' },
  { type: 'p', text: 'Solicitarea transmisă prin formularul de contact sau prin celelalte canale de comunicare nu obligă niciuna dintre părți la încheierea contractului. NOMA poate actualiza prețurile, pachetele și condițiile publicate; modificările nu afectează contractele deja încheiate.' },

  { type: 'h2', text: '6. Cursul avansat de design interior' },
  { type: 'p', text: 'Informațiile de mai jos sunt cele afișate pe pagina cursului, pentru seria care începe la 1 februarie 2027:' },
  { type: 'ul', items: ['Durata: 4 luni, de la 1 februarie 2027 până la 11 iunie 2027;', 'Lecții live: luni și vineri, între orele 17:30 și 19:30;', 'Prețul: 1500 €, care poate fi achitat în 2 sau mai multe tranșe;', 'Rezervarea locului: avans de 200 €, inclus în prețul cursului, nu o sumă adițională;', 'Numărul de locuri este limitat.'] },
  { type: 'p', text: 'Înscrierea se desfășoară astfel: NOMA și solicitantul discută detaliile cursului și modalitatea de plată; solicitantul achită avansul de 200 € și este înregistrat la curs; ulterior, părțile semnează contractul.' },
  { type: 'p', text: 'Pentru fiecare lecție, participanții primesc pe Telegram linkul de conectare la lecția live, desfășurată pe platforma Zoom. Înregistrarea lecției este transmisă participanților imediat după încheierea acesteia. Materialele cursului sunt organizate în grupul de Telegram al cursului.' },
  { type: 'p', text: 'La ultima întâlnire, participanții primesc certificatul de absolvire, împreună cu feedback individual.' },
  { type: 'link', text: 'Pagina cursului, cu programa și formatul', path: '/curs', plain: true },

  { type: 'h2', text: '7. Proprietatea intelectuală' },
  { type: 'p', text: 'Textele, fotografiile, randările și celelalte materiale publicate pe site prezintă proiectele NOMA și sunt protejate de legislația privind dreptul de autor și drepturile conexe.' },
  { type: 'p', text: 'Reproducerea, copierea, distribuirea sau utilizarea acestor materiale în alt scop decât consultarea personală este permisă numai cu acordul scris prealabil al NOMA, pe care îl puteți solicita la datele de contact de mai sus.' },

  { type: 'h2', text: '8. Utilizarea site-ului' },
  { type: 'p', text: 'Utilizatorul se obligă să folosească site-ul în conformitate cu legislația aplicabilă și cu prezenții Termeni și condiții. Este interzis:' },
  { type: 'ul', items: ['utilizarea site-ului în scopuri ilegale sau care pot prejudicia NOMA ori terți;', 'accesarea neautorizată a sistemelor site-ului sau orice încercare de a-i afecta funcționarea;', 'transmiterea, prin formularele de contact, a unor informații false, a datelor altor persoane fără drept sau a unor conținuturi ilicite.'] },

  { type: 'h2', text: '9. Limitarea răspunderii' },
  { type: 'p', text: 'NOMA depune diligențele necesare pentru ca informațiile publicate pe site să fie corecte și actualizate, însă nu garantează absența oricăror erori sau omisiuni.' },
  { type: 'p', text: 'Site-ul poate conține trimiteri către site-uri și platforme ale unor terți (rețele sociale, aplicații de mesagerie, hărți). NOMA nu controlează conținutul și politicile acestora și nu răspunde pentru ele. NOMA nu răspunde nici pentru întreruperile temporare ale site-ului cauzate de motive tehnice independente de voința sa.' },

  { type: 'h2', text: '10. Protecția datelor cu caracter personal și cookie-urile' },
  { type: 'p', text: 'Prelucrarea datelor cu caracter personal se realizează în conformitate cu Politica de confidențialitate, iar utilizarea cookie-urilor în conformitate cu Politica privind cookie-urile, ambele publicate pe site-ul www.noma.md.' },

  { type: 'h2', text: '11. Legea aplicabilă și soluționarea litigiilor' },
  { type: 'p', text: 'Prezenții Termeni și condiții sunt guvernați de legislația Republicii Moldova. Eventualele neînțelegeri se soluționează pe cale amiabilă, iar în lipsa unui acord, de către instanțele judecătorești competente din Republica Moldova.' },

  { type: 'h2', text: '12. Modificarea termenilor' },
  { type: 'p', text: 'NOMA își rezervă dreptul de a actualiza prezenții Termeni și condiții atunci când intervin modificări ale serviciilor, ale site-ului sau ale legislației aplicabile. Versiunea actualizată va fi publicată pe site-ul www.noma.md, împreună cu data ultimei modificări.' },

  { type: 'p', text: '„NOMA DESIGN” S.R.L.' },
  { type: 'p', text: `office@noma.md\n${PHONE}` },
];

const TERMS_BODY_RU: LegalBlock[] = [
  { type: 'p', text: '«NOMA DESIGN» S.R.L.' },

  { type: 'h2', text: '1. Общая информация' },
  { type: 'p', text: 'Настоящие Условия использования регулируют доступ к сайту www.noma.md и его использование, а также информацию, опубликованную на нём об услугах, оказываемых «NOMA DESIGN» S.R.L.' },
  { type: 'p', text: '«NOMA DESIGN» S.R.L. (далее «NOMA»), IDNO 1026023147756, юридический адрес: мун. Кишинэу, ул. Георге Асаки 79/2, оф. 20, Республика Молдова, администрирует сайт www.noma.md. Вы можете связаться с нами:' },
  { type: 'ul', items: ['E-mail: office@noma.md', `Телефон: ${PHONE}`, 'Юридический адрес: мун. Кишинэу, ул. Георге Асаки 79/2, оф. 20;', 'Офис для клиентов: мун. Кишинэу, шос. Хынчешть 104.'] },
  { type: 'p', text: 'Заходя на сайт и пользуясь им, пользователь подтверждает, что ознакомился с настоящими Условиями использования. Если вы с ними не согласны, просим не пользоваться сайтом.' },

  { type: 'h2', text: '2. Услуги, представленные на сайте' },
  { type: 'p', text: 'На сайте представлены следующие услуги:' },
  { type: 'ul', items: ['дизайн интерьера;', 'дизайн экстерьера;', 'ремонт под ключ;', 'продвинутый курс дизайна интерьера.'] },
  { type: 'p', text: 'Информация об услугах, ценах и условиях соответствует данным, размещённым на страницах «Услуги» и «Ремонт» и на странице курса на момент посещения.' },

  { type: 'h2', text: '3. Дизайн интерьера: пакеты и цены' },
  { type: 'p', text: 'Цены указаны в евро за квадратный метр (€/м²). Пакеты различаются уровнем технической детализации и объёмом консультаций.' },
  ...packageBlocks('ru'),
  { type: 'p', text: 'Для дизайна экстерьера цена не указана. Предложение определяется индивидуально, в зависимости от характеристик проекта. Чтобы получить предложение, свяжитесь с нами через кнопку «Записаться на консультацию» на странице «Услуги» или через страницу «Контакт».' },

  { type: 'h2', text: '4. Ремонт под ключ' },
  { type: 'p', text: 'Услуга ремонта под ключ состоит в координации всего процесса ремонта и обустройства в соответствии с дизайн-проектом, утверждённым клиентом. Согласно информации, опубликованной на сайте, услуга может включать:' },
  { type: 'ul', items: ['выполнение инженерных, строительных и отделочных работ силами команды NOMA;', 'технический надзор за объектом и проверку соответствия выполнения проекту;', 'техническое проектирование, изготовление и монтаж мебели на заказ, а также координацию заказа мягкой мебели;', 'закупку, приёмку и доставку отделочных и инженерных материалов, оборудования и необходимых аксессуаров.'] },
  { type: 'p', text: 'Предмет, этапы, сроки выполнения, цена и порядок оплаты определяются в договоре, заключённом с клиентом, на основании утверждённого проекта.' },

  { type: 'h2', text: '5. Информационный характер опубликованных сведений' },
  { type: 'p', text: 'Информация, опубликованная на сайте, носит информационный характер и не является публичной офертой. Отношения между NOMA и клиентом возникают только на основании договора, заключённого в письменной форме, в котором определяются предмет, цена, сроки и условия оплаты.' },
  { type: 'p', text: 'Запрос, направленный через форму обратной связи или иные каналы связи, не обязывает ни одну из сторон заключить договор. NOMA может обновлять опубликованные цены, пакеты и условия; изменения не затрагивают уже заключённые договоры.' },

  { type: 'h2', text: '6. Продвинутый курс дизайна интерьера' },
  { type: 'p', text: 'Информация ниже соответствует данным на странице курса для потока, который начинается 1 февраля 2027 года:' },
  { type: 'ul', items: ['Длительность: 4 месяца, с 1 февраля 2027 года по 11 июня 2027 года;', 'Живые занятия: по понедельникам и пятницам, с 17:30 до 19:30;', 'Стоимость: 1500 €, можно оплатить в 2 или более платежа;', 'Бронирование места: аванс 200 €, входящий в стоимость курса, а не дополнительная сумма;', 'Количество мест ограничено.'] },
  { type: 'p', text: 'Запись проходит следующим образом: NOMA и заявитель обсуждают детали курса и порядок оплаты; заявитель вносит аванс 200 € и регистрируется на курс; затем стороны подписывают договор.' },
  { type: 'p', text: 'На каждое занятие участники получают в Telegram ссылку для подключения к живому уроку на платформе Zoom. Запись урока направляется участникам сразу после его окончания. Материалы курса собраны в Telegram-группе курса.' },
  { type: 'p', text: 'На последней встрече участники получают сертификат об окончании курса с индивидуальной обратной связью.' },
  { type: 'link', text: 'Страница курса (на румынском): программа и формат', path: '/curs', plain: true },

  { type: 'h2', text: '7. Интеллектуальная собственность' },
  { type: 'p', text: 'Тексты, фотографии, визуализации и другие материалы, опубликованные на сайте, представляют проекты NOMA и защищены законодательством об авторском праве и смежных правах.' },
  { type: 'p', text: 'Воспроизведение, копирование, распространение или использование этих материалов в целях, отличных от личного ознакомления, допускается только с предварительного письменного согласия NOMA, которое вы можете запросить по указанным выше контактным данным.' },

  { type: 'h2', text: '8. Использование сайта' },
  { type: 'p', text: 'Пользователь обязуется использовать сайт в соответствии с применимым законодательством и настоящими Условиями использования. Запрещается:' },
  { type: 'ul', items: ['использовать сайт в незаконных целях или способом, который может причинить ущерб NOMA или третьим лицам;', 'несанкционированно обращаться к системам сайта или пытаться нарушить его работу;', 'передавать через формы обратной связи ложную информацию, данные других лиц без права на это или противоправный контент.'] },

  { type: 'h2', text: '9. Ограничение ответственности' },
  { type: 'p', text: 'NOMA прилагает необходимые усилия, чтобы информация на сайте была точной и актуальной, но не гарантирует отсутствия каких-либо ошибок или пропусков.' },
  { type: 'p', text: 'Сайт может содержать ссылки на сайты и платформы третьих лиц (социальные сети, мессенджеры, карты). NOMA не контролирует их содержание и политики и не отвечает за них. NOMA также не отвечает за временные перебои в работе сайта, вызванные техническими причинами, не зависящими от её воли.' },

  { type: 'h2', text: '10. Защита персональных данных и файлы cookie' },
  { type: 'p', text: 'Обработка персональных данных осуществляется в соответствии с Политикой конфиденциальности, а использование файлов cookie в соответствии с Политикой использования cookie, обе опубликованы на сайте www.noma.md.' },

  { type: 'h2', text: '11. Применимое право и разрешение споров' },
  { type: 'p', text: 'Настоящие Условия использования регулируются законодательством Республики Молдова. Возможные разногласия разрешаются путём переговоров, а при отсутствии согласия компетентными судами Республики Молдова.' },

  { type: 'h2', text: '12. Изменение условий' },
  { type: 'p', text: 'NOMA оставляет за собой право обновлять настоящие Условия использования при изменении услуг, сайта или применимого законодательства. Обновлённая версия будет опубликована на сайте www.noma.md вместе с датой последнего изменения.' },

  { type: 'p', text: '«NOMA DESIGN» S.R.L.' },
  { type: 'p', text: `office@noma.md\n${PHONE}` },
];

const TERMS_BODY_EN: LegalBlock[] = [
  { type: 'p', text: '“NOMA DESIGN” S.R.L.' },

  { type: 'h2', text: '1. General information' },
  { type: 'p', text: 'These Terms and Conditions govern access to and use of the website www.noma.md, as well as the information published on it about the services provided by “NOMA DESIGN” S.R.L.' },
  { type: 'p', text: '“NOMA DESIGN” S.R.L. (hereinafter “NOMA”), IDNO 1026023147756, with its registered office in Chisinau, 79/2 Gheorghe Asachi St., office 20, Republic of Moldova, runs the website www.noma.md. You can contact us at:' },
  { type: 'ul', items: ['E-mail: office@noma.md', `Phone: ${PHONE}`, 'Registered office: Chisinau, 79/2 Gheorghe Asachi St., office 20;', 'Client office: Chisinau, 104 Hîncești Highway.'] },
  { type: 'p', text: 'By accessing and using the website, the user confirms that they have read these Terms and Conditions. If you do not agree with them, please do not use the website.' },

  { type: 'h2', text: '2. Services presented on the website' },
  { type: 'p', text: 'The following services are presented on the website:' },
  { type: 'ul', items: ['interior design;', 'exterior design;', 'turnkey renovation;', 'the advanced interior design course.'] },
  { type: 'p', text: 'The information about services, prices and conditions is the information shown, at the time you visit, on the “Services” and “Renovation” pages and on the course page.' },

  { type: 'h2', text: '3. Interior design: packages and prices' },
  { type: 'p', text: 'Prices are expressed in euro, per square meter (€/m²). The packages differ in the level of technical detail and in the amount of consultation included.' },
  ...packageBlocks('en'),
  { type: 'p', text: 'No price is shown for exterior design. The offer is set individually, depending on the characteristics of the project. For an offer, you can contact us through the “Book a consultation” button on the “Services” page or through the “Contact” page.' },

  { type: 'h2', text: '4. Turnkey renovation' },
  { type: 'p', text: 'The turnkey renovation service consists of coordinating the whole renovation and fit-out process, in line with the design project approved by the client. According to the information published on the website, the service may include:' },
  { type: 'ul', items: ['carrying out technical installations, construction and finishing works by the NOMA team;', 'technical supervision of the site and checking that the execution matches the project;', 'technical design, production and installation of custom furniture, and coordinating the order of soft furniture;', 'purchasing, receiving and delivering finishing and installation materials, equipment and the necessary accessories.'] },
  { type: 'p', text: 'The subject matter, stages, execution deadlines, price and payment method are set in the contract concluded with the client, based on the approved project.' },

  { type: 'h2', text: '5. Informative nature of the published information' },
  { type: 'p', text: 'The information published on the website is informative and does not constitute a public offer. The relationship between NOMA and the client arises only through the contract concluded in writing, which sets the subject matter, the price, the deadlines and the payment terms.' },
  { type: 'p', text: 'A request sent through the contact form or the other communication channels does not oblige either party to conclude a contract. NOMA may update the published prices, packages and conditions; the changes do not affect contracts already concluded.' },

  { type: 'h2', text: '6. The advanced interior design course' },
  { type: 'p', text: 'The information below is the information shown on the course page, for the group starting on February 1, 2027:' },
  { type: 'ul', items: ['Duration: 4 months, from February 1, 2027 to June 11, 2027;', 'Live lessons: Mondays and Fridays, between 17:30 and 19:30;', 'Price: €1500, payable in 2 or more installments;', 'Booking a place: a €200 advance, included in the course price, not an additional sum;', 'The number of places is limited.'] },
  { type: 'p', text: 'Enrollment works as follows: NOMA and the applicant discuss the course details and the payment method; the applicant pays the €200 advance and is registered for the course; afterwards, the parties sign the contract.' },
  { type: 'p', text: 'Before each lesson, participants receive on Telegram the link to join the live lesson held on the Zoom platform. The recording of the lesson is sent to participants immediately after it ends. The course materials are organized in the course Telegram group.' },
  { type: 'p', text: 'At the last meeting, participants receive the graduation certificate, together with individual feedback.' },
  { type: 'link', text: 'Course page (in Romanian), with the program and format', path: '/curs', plain: true },

  { type: 'h2', text: '7. Intellectual property' },
  { type: 'p', text: 'The texts, photos, renders and other materials published on the website present NOMA’s projects and are protected by copyright and related rights legislation.' },
  { type: 'p', text: 'Reproducing, copying, distributing or using these materials for any purpose other than personal viewing is permitted only with NOMA’s prior written consent, which you can request at the contact details above.' },

  { type: 'h2', text: '8. Use of the website' },
  { type: 'p', text: 'The user undertakes to use the website in accordance with the applicable legislation and these Terms and Conditions. It is prohibited to:' },
  { type: 'ul', items: ['use the website for unlawful purposes or in a way that may harm NOMA or third parties;', 'access the website’s systems without authorization or attempt to affect their operation;', 'send, through the contact forms, false information, other people’s data without the right to do so, or unlawful content.'] },

  { type: 'h2', text: '9. Limitation of liability' },
  { type: 'p', text: 'NOMA takes the necessary care to keep the information on the website correct and up to date, but does not guarantee that there are no errors or omissions.' },
  { type: 'p', text: 'The website may contain links to the websites and platforms of third parties (social networks, messaging apps, maps). NOMA does not control their content and policies and is not responsible for them. NOMA is also not responsible for temporary interruptions of the website caused by technical reasons beyond its control.' },

  { type: 'h2', text: '10. Personal data protection and cookies' },
  { type: 'p', text: 'Personal data is processed in accordance with the Privacy Policy, and cookies are used in accordance with the Cookie Policy, both published on the website www.noma.md.' },

  { type: 'h2', text: '11. Governing law and dispute resolution' },
  { type: 'p', text: 'These Terms and Conditions are governed by the legislation of the Republic of Moldova. Any disagreements are settled amicably and, failing an agreement, by the competent courts of the Republic of Moldova.' },

  { type: 'h2', text: '12. Changes to the terms' },
  { type: 'p', text: 'NOMA reserves the right to update these Terms and Conditions when changes occur in the services, the website or the applicable legislation. The updated version will be published on the website www.noma.md, together with the date of the last change.' },

  { type: 'p', text: '“NOMA DESIGN” S.R.L.' },
  { type: 'p', text: `office@noma.md\n${PHONE}` },
];

const TERMS_RO: LegalPageContent = {
  title: 'Termeni și condiții',
  seoTitle: 'Termeni și condiții | NOMA Design',
  seoDescription:
    'Termenii și condițiile site-ului noma.md: serviciile NOMA DESIGN S.R.L., pachetele de design interior cu prețurile pe metru pătrat, renovarea la cheie, cursul avansat de design interior, proprietatea intelectuală și legea aplicabilă.',
  updatedIso: '2026-11-25',
  updatedLabel: '25 noiembrie 2026',
  updatedPrefix: 'Ultima actualizare',
  body: TERMS_BODY_RO,
};

const TERMS_RU: LegalPageContent = {
  title: 'Условия использования',
  seoTitle: 'Условия использования | NOMA Design',
  seoDescription:
    'Условия использования сайта noma.md: услуги NOMA DESIGN S.R.L., пакеты дизайна интерьера с ценами за квадратный метр, ремонт под ключ, продвинутый курс дизайна интерьера, интеллектуальная собственность и применимое право.',
  updatedIso: '2026-11-25',
  updatedLabel: '25 ноября 2026',
  updatedPrefix: 'Последнее обновление',
  body: withNote('ru', TERMS_BODY_RU),
};

const TERMS_EN: LegalPageContent = {
  title: 'Terms and conditions',
  seoTitle: 'Terms and conditions | NOMA Design',
  seoDescription:
    'Terms and conditions of the noma.md website: the services of NOMA DESIGN S.R.L., interior design packages with prices per square meter, turnkey renovation, the advanced interior design course, intellectual property and governing law.',
  updatedIso: '2026-11-25',
  updatedLabel: 'November 25, 2026',
  updatedPrefix: 'Last updated',
  body: withNote('en', TERMS_BODY_EN),
};

export const LEGAL_CONTENT: Record<LegalKind, Record<Language, LegalPageContent>> = {
  privacy: { ro: PRIVACY_RO, ru: PRIVACY_RU, en: PRIVACY_EN },
  cookies: { ro: COOKIES_RO, ru: COOKIES_RU, en: COOKIES_EN },
  'intrebari-frecvente': FAQ_CONTENT,
  dictionar: DICTIONARY_CONTENT,
  terms: { ro: TERMS_RO, ru: TERMS_RU, en: TERMS_EN },
};
