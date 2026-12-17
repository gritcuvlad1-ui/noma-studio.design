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
};

/** articolul de blog care explică fiecare pachet; `#id-ul pachetului` duce la secțiunea lui (butonul „Detalii” de pe /servicii).
    Stă aici, nu în blogPosts.ts, ca pagina de prețuri să nu încarce tot textul articolelor. */
export const PACKAGES_POST_SLUG = 'cat-costa-un-proiect-de-design-interior';

/** Full: renovarea costă ÎN PLUS față de prețul pachetului ales, €/m² (clarificat de Vlad 2026-11-25) */
export const RENOVATION_FROM = 10;

export const PACKAGES: PackageData[] = [
  {
    id: 'basic-1', name: 'Basic I', price: 10, from: true,
    features: {
      ro: ['Check-list completat de sine stătător', 'Amplasare mobilier: o variantă', 'Randări 3D: o rundă'],
      ru: ['Чек-лист, заполненный самостоятельно', 'Расстановка мебели: один вариант', '3D-визуализации: один раунд'],
      en: ['Checklist completed on your own', 'Furniture layout: one option', '3D renders: one round'],
    },
  },
  {
    id: 'basic-2', name: 'Basic II', price: 15, from: true,
    /* 2026-12-16, cerut de Vlad: la Basic II albumul tehnic nu mai e numit „integral” (rămâne „integral” la Intermediate și Advanced) */
    features: {
      ro: ['Check-list completat de sine stătător', 'Amplasare mobilier: o variantă', 'Album tehnic', 'Randări 3D: o rundă'],
      ru: ['Чек-лист, заполненный самостоятельно', 'Расстановка мебели: один вариант', 'Технический альбом', '3D-визуализации: один раунд'],
      en: ['Checklist completed on your own', 'Furniture layout: one option', 'Technical album', '3D renders: one round'],
    },
  },
  /* 2026-12-08, cerut de Vlad: pachetul Basic III (de la 25€/m²) a fost scos. Conținea: 2 convorbiri live, amplasare mobilier + o rundă de
     modificări, album tehnic integral, randări 3D + o rundă de modificări. Scos și din FAQ, blog, descrierile SEO și llms.txt. */
  {
    id: 'intermediate', name: 'Intermediate', price: 30, from: true,
    features: {
      ro: ['2 convorbiri live', 'Disponibilitate 7 din 7 în mesaje și apeluri', 'Amplasare mobilier: 2 variante + o rundă de modificări', 'Album tehnic integral', 'Randări 3D + o rundă de modificări (3 per cameră)', 'Tur virtual 360°'],
      ru: ['2 живые консультации', 'На связи 7 дней в неделю: сообщения и звонки', 'Расстановка мебели: 2 варианта + один раунд правок', 'Полный технический альбом', '3D-визуализации + один раунд правок (3 на комнату)', 'Виртуальный тур 360°'],
      en: ['2 live conversations', 'Available 7 days a week by message and phone', 'Furniture layout: 2 options + one round of changes', 'Full technical album', '3D renders + one round of changes (3 per room)', '360° virtual tour'],
    },
  },
  {
    id: 'advanced', name: 'Advanced', price: 45, from: true,
    features: {
      ro: ['Convorbiri nelimitate', 'Disponibilitate 7 din 7 în mesaje și apeluri', 'Amplasare mobilier: 2 variante + brainstorming', 'Album tehnic integral', 'Randări 3D + 2 runde de modificări + brainstorming', 'Tur virtual 360°'],
      ru: ['Консультации без ограничений', 'На связи 7 дней в неделю: сообщения и звонки', 'Расстановка мебели: 2 варианта + брейншторминг', 'Полный технический альбом', '3D-визуализации + 2 раунда правок + брейншторминг', 'Виртуальный тур 360°'],
      en: ['Unlimited conversations', 'Available 7 days a week by message and phone', 'Furniture layout: 2 options + brainstorming', 'Full technical album', '3D renders + 2 rounds of changes + brainstorming', '360° virtual tour'],
    },
  },
  {
    id: 'full', name: 'Full', price: null,
    features: {
      ro: [`Orice pachet dintre: Basic II, Intermediate, Advanced + renovare (de la ${RENOVATION_FROM}€/m²)`], // 2026-12-03, cerut: o singură informație, deci un singur rând (un cristal)
      ru: [`Любой пакет на выбор: Basic II, Intermediate, Advanced + ремонт (от ${RENOVATION_FROM}€/м²)`],
      en: [`Any of these packages: Basic II, Intermediate, Advanced + renovation (from €${RENOVATION_FROM}/m²)`],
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
