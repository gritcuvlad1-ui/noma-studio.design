/* Mozaicul galeriei de pe pagina unui proiect, scos din ProjectDetails.tsx
   (2026-10-27) ca pagina Portofoliu să poată preîncărca EXACT primul rând,
   cu aceleași `sizes` (altfel browserul ar alege altă variantă și ar descărca
   de două ori). Logica e neschimbată. */

import { IMAGE_META } from '../data/imageMeta';

export type EditorialRow = {
  type: string;
  items: { img: string; originalIndex: number; span: number }[];
};

/* `sizes` pentru celulele mozaicului, după span (galeria din ProjectDetails.tsx) */
export const GALLERY_SIZES: Record<number, string> = {
  6: '(min-width: 1440px) 640px, 50vw',
  4: '(min-width: 1440px) 420px, 33vw',
  3: '(min-width: 1440px) 310px, 25vw',
};

/* Raportul celulei din mozaic (CSS: .pd-span-6 1.6, .pd-span-3 0.8, .pd-row-b .pd-span-4 0.8, .pd-row-a .pd-span-4 1.6,
   rândul singur 3/2). Aceleași valori la orice lățime de ecran. */
const cellAspect = (rowType: string, span: number) =>
  span === 6 ? 1.6 : span === 3 ? 0.8 : span === 4 ? (rowType === 'A' ? 1.6 : 0.8) : 1.5;

/* 2026-11-05 („pozele nu sunt optimizate când nu sunt deschise”): celulele sunt cu `object-fit: cover`. O poză LATĂ
   într-o celulă ÎNALTĂ (ex. 1,6 în 0,8) e scalată după ÎNĂLȚIME, deci are nevoie de de 2× mai mulți pixeli în lățime
   decât lățimea celulei. `sizes` spunea doar lățimea celulei ⇒ browserul alegea varianta prea mică și o mărea (moale,
   măsurat pe Pegas: 900 px în loc de ~1250). Aici `sizes` se înmulțește cu raportul dintre poză și celulă. */
const scaleSizes = (sizes: string, f: number) =>
  f <= 1.01 ? sizes : sizes.replace(/(\d+(?:\.\d+)?)(px|vw)/g, (_, n, u) => `${Math.round(Number(n) * f)}${u}`);

/* UN singur loc pentru `sizes` al unei celule: îl folosesc și pagina proiectului, și preîncărcarea din Portofoliu
   (trebuie IDENTICE, altfel poza se descarcă de două ori). */
export const gallerySizes = (item: { img: string; span: number }, rowType: string) => {
  const base = GALLERY_SIZES[item.span] ?? GALLERY_SIZES[6];
  const meta = IMAGE_META[item.img];
  if (!meta) return base;
  return scaleSizes(base, Math.min(meta[0] / meta[1] / cellAspect(rowType, item.span), 2.2));
};

/* Grila filtrată (Living, Bucătărie…): 3 coloane peste 1024 px, 2 sub; celule 3/2 (1,5) până la 768 px, apoi 3/4 (0,75)
   (ProjectDetails.css). Același principiu: poza lată în celula înaltă cere mai mulți pixeli. */
export const filteredGallerySizes = (img: string) => {
  const meta = IMAGE_META[img];
  const a = meta ? meta[0] / meta[1] : 1.5;
  const f = (cell: number) => Math.min(Math.max(a / cell, 1), 2.2);
  return [
    `(min-width: 1440px) ${scaleSizes('430px', f(1.5))}`,
    `(min-width: 1025px) ${scaleSizes('33vw', f(1.5))}`,
    `(min-width: 769px) ${scaleSizes('50vw', f(1.5))}`,
    scaleSizes('50vw', f(0.75)),
  ].join(', ');
};

export const generateEditorialRows = (images: string[]): EditorialRow[] => {
  const rowTypes = ['B', 'C_LEFT', 'B', 'C_MID', 'B', 'C_RIGHT', 'A'];
  const rows: EditorialRow[] = [];
  let i = 0;
  while (i < images.length) {
    const remaining = images.length - i;
    
    if (remaining === 4) {
      rows.push({
        type: 'B',
        items: [
          { img: images[i], originalIndex: i, span: 6 },
          { img: images[i + 1], originalIndex: i + 1, span: 6 }
        ]
      });
      rows.push({
        type: 'B',
        items: [
          { img: images[i + 2], originalIndex: i + 2, span: 6 },
          { img: images[i + 3], originalIndex: i + 3, span: 6 }
        ]
      });
      i += 4;
    } else if (remaining === 2) {
      rows.push({
        type: 'B',
        items: [
          { img: images[i], originalIndex: i, span: 6 },
          { img: images[i + 1], originalIndex: i + 1, span: 6 }
        ]
      });
      i += 2;
    } else if (remaining === 1) {
      rows.push({
        type: 'B',
        items: [{ img: images[i], originalIndex: i, span: 12 }]
      });
      i += 1;
    } else {
      const type = rowTypes[(i / 3) % rowTypes.length];
      let spans = [4, 4, 4];
      if (type === 'C_LEFT') spans = [6, 3, 3];
      if (type === 'C_MID') spans = [3, 6, 3];
      if (type === 'C_RIGHT') spans = [3, 3, 6];

      rows.push({
        type,
        items: [
          { img: images[i], originalIndex: i, span: spans[0] },
          { img: images[i + 1], originalIndex: i + 1, span: spans[1] },
          { img: images[i + 2], originalIndex: i + 2, span: spans[2] }
        ]
      });
      i += 3;
    }
  }
  return rows;
};

// Galeria filtrată (Living/Bucătărie/...) folosește ACELAȘI grid editorial
// (forme/span-uri variate) ca „Toate" — doar setul de imagini diferă.
