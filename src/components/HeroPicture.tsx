import type { ImgHTMLAttributes } from 'react';
import { heroSources } from '../utils/images';
import PortfolioPicture from './PortfolioPicture';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'sizes'> & {
  /** coperta proiectului (WebP din portofoliu) */
  src: string;
  /** `sizes` pentru coperțile care n-au variante „-hero” (ex. cover din admin) */
  fallbackSizes: string;
};

/* Poza din sliderul de pe tot ecranul (2026-10-30). Coperțile din
   src/data/heroImages.ts au variante proprii: pe telefon în portret o tăietură
   3:5 din centru (exact ce se vede cu object-fit: cover), altfel poza întreagă
   până la 2880 px, AVIF întâi. Restul cad pe <PortfolioPicture>, ca înainte.
   Aceleași surse le folosește și preîncărcarea din HeroProjectSlider
   (heroSources), ca browserul să descarce o singură dată. */
export default function HeroPicture({ src, fallbackSizes, ...img }: Props) {
  const h = heroSources(src);
  if (!h) return <PortfolioPicture src={src} sizes={fallbackSizes} {...img} />;
  return (
    <picture className="rp">
      {h.sources.map((s) => (
        <source key={`${s.media ?? 'all'}-${s.type}`} media={s.media} type={s.type} srcSet={s.srcSet} sizes={s.sizes} />
      ))}
      <img src={h.img.src} srcSet={h.img.srcSet} sizes={h.img.sizes} {...img} />
    </picture>
  );
}
