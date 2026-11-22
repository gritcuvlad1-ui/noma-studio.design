import type { ReactNode } from 'react';

/* *cuvinte* din textele i18n = evidențiate (2026-11-21, cerut: „cuvinte evidențiate, personalizat, dar nu exagerat”): o expresie, două cel mult, pe text.
   Stilul îl dă fiecare secțiune prin clasa primită (nuanță + italic, FĂRĂ îngroșare și FĂRĂ subliniere: sublinierea arată ca un link). */
export const rich = (text: string, cls = 'rv-hl'): ReactNode[] =>
  text.split('*').map((part, i) => (i % 2 ? <strong key={i} className={cls}>{part}</strong> : part));

export const capFirst = (x: string) => x.charAt(0).toLocaleUpperCase() + x.slice(1);
