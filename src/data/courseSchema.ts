import { ORG_ID, SITE_URL, organizationSchema, breadcrumbSchema } from '../utils/seo';

/* Schema JSON-LD pentru pagina /curs (2026-11-17, când /curs a devenit indexabilă): Course cu seria, programul
   săptămânal, prețul și locurile limitate, plus WebPage + breadcrumb. Datele sunt ale seriei de pe pagină
   (CursLanding.tsx: FORMAT_ROWS). La serie nouă sau preț nou se schimbă AICI, în Helmet-ul din CursLanding.tsx
   (titlu/descriere), în „Termeni și condiții” §6 (src/data/legalContent.ts), în public/llms.txt și `lastmod` din sitemap. */

export const COURSE_URL = `${SITE_URL}/curs`;
export const COURSE_TITLE = 'Curs de design interior în Chișinău | NOMA School';
export const COURSE_DESCRIPTION =
  /* 150 de caractere, ca data, durata, prețul și certificatul să se vadă întregi în Google (2026-12-06; înainte 181, se tăia
     după „1 februarie”). „6–7 luni” = cele 4–5 luni de lecții live + 2 luni de lucru individual de pe pagină (FORMAT_ROWS). */
  'Curs avansat de design interior din 1 februarie 2027: 6–7 luni, lecții live, 1000 sau 1500 €, certificat. AutoCAD, 3Ds Max, moodboard și lucrul cu clienții.';

export function courseJsonLd(homeLabel: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organizationSchema('ro'),
      {
        '@type': 'WebPage',
        '@id': `${COURSE_URL}#webpage`,
        url: COURSE_URL,
        name: COURSE_TITLE,
        description: COURSE_DESCRIPTION,
        inLanguage: 'ro',
        breadcrumb: breadcrumbSchema('ro', homeLabel, [{ name: 'Curs de design interior', path: '/curs' }]),
      },
      {
        '@type': 'Course',
        '@id': `${COURSE_URL}#course`,
        name: 'Curs avansat de design interior NOMA School',
        description: COURSE_DESCRIPTION,
        url: COURSE_URL,
        inLanguage: 'ro',
        provider: { '@id': ORG_ID },
        educationalCredentialAwarded: 'Certificat de absolvire',
        timeRequired: 'P4M',
        hasCourseInstance: {
          '@type': 'CourseInstance',
          courseMode: 'online',
          startDate: '2027-02-01',
          endDate: '2027-06-11',
          courseSchedule: {
            '@type': 'Schedule',
            repeatFrequency: 'P1W',
            byDay: ['https://schema.org/Monday', 'https://schema.org/Friday'],
            startTime: '17:30',
            endTime: '19:30',
            scheduleTimezone: 'Europe/Chisinau',
          },
          offers: {
            /* 2026-12-17, Vlad: cursul are două variante, 1000 € și 1500 € (cardul „Locuri limitate”, FAQ, llms.txt). Ce cuprinde fiecare
               nu e scris încă nicăieri; când aflăm, devin două Offer cu nume. */
            '@type': 'AggregateOffer',
            category: 'Paid',
            lowPrice: 1000,
            highPrice: 1500,
            offerCount: 2,
            priceCurrency: 'EUR',
            availability: 'https://schema.org/LimitedAvailability',
            url: COURSE_URL,
          },
        },
      },
    ],
  };
}
