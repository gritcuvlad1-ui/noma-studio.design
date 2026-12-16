import { useEffect, useRef, useState } from 'react';
import PortfolioPicture from './PortfolioPicture';
import { useCardReveal } from '../utils/useCardReveal';
import { useLanguage } from '../i18n/LanguageContext';
import './FallPhoto.css';
import { rich } from '../utils/rich';
import { RevealCard, RevealFog } from './HomeReveal';
import './NomaAboutSection.css';

/* A treia secțiune a homepage-ului (2026-11-04). Refăcută 2026-11-11 „fix în fix” după a doua secțiune de pe arshawnarbabi.com (cerut de Vlad):
   - ca la el: poza are lățimea `calc(39vw - 44px)` pe desktop, pătrată, intră cu un clip-reveal din colțul stânga-sus; în dreapta, textul mare care se
     colorează LITERĂ CU LITERĂ la derulare (aprins = crem, neaprins = estompat);
   - sub ea, ca la „What a project includes”: titlul „Unde ne aflăm” în stânga și al doilea text în dreapta, colorat la fel la derulare.
   Textul real e în `sr-only` (cititoare de ecran, Google); literele sunt `aria-hidden`. Fără JS sau cu `prefers-reduced-motion`: tot textul aprins. */

/* `sizes` crește cu zoom-ul cu două degete (visualViewport.scale), ca poza să nu se pixeleze la apropiere: vezi /imagini, regula 1b. */
const photoSizes = (zoom: number) =>
  zoom > 1.05
    ? `(min-width: 700px) calc(35.95vw * ${zoom.toFixed(2)}), calc(100vw * ${zoom.toFixed(2)})`
    : '(min-width: 700px) 35.95vw, 100vw'; /* 2026-12-03: poza = 517.6 px la 1440 (35,95vw) pe orice ecran ≥ 700 px */

function usePinchZoom() {
  const [zoom, setZoom] = useState(1);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const onResize = () => setZoom((z) => (vv.scale > z + 0.05 ? vv.scale : z)); // doar crește: nu cer înapoi o variantă mai mică
    vv.addEventListener('resize', onResize);
    return () => vv.removeEventListener('resize', onResize);
  }, []);
  return zoom;
}

const SIDE_WORD: Record<string, string> = { ro: 'cine suntem noi?', ru: 'кто мы?', en: 'who we are?' };

const NomaAboutSection = () => {
  const { t, language } = useLanguage();
  const sizes = photoSizes(usePinchZoom());
  const introRef = useRef<HTMLDivElement>(null); // observat: cardul NETĂIAT (clip-ul e pe `img`, nu pe card)
  const intro = useCardReveal(introRef);

  return (
    <section className="noma-about" aria-label={t.home.nomaAria}>
      <h2 className="sr-only">
        {t.home.nomaTitle1} {t.home.nomaTitle2}
      </h2>

      <div className="noma-about-wrap noma-about-intro">
        <div ref={introRef} className={`noma-about-card fall-box fall-side${intro.on ? ' is-in' : ''}${intro.fast ? ' is-fast' : ''}${intro.up ? ' is-up' : ''}`}>
          <PortfolioPicture
            src="/noma-design/fondatori.webp"
            withThumbs
            sizes={sizes}
            alt={t.home.nomaAltFounders}
            width={1333}
            height={2000}
            loading="lazy"
            decoding="async"
          />
        </div>
        {/* 2026-11-18, cerut: a doua poză (biroul) scoasă, iar textul de jos unit cu cel de sus: un singur bloc, lângă poza fondatorilor. */}
        {/* 2026-11-18, cerut: în golul dintre poză și ramă, „cine suntem noi” pe verticală: se citește de sus în jos, cu „picioarele” literelor spre stânga (writing-mode: vertical-rl), cam cât înălțimea pozei. Decor: aria-hidden (textul real e în rest). */}
        {/* 2026-11-18, cerut: în golul dintre poză și ramă, „cine suntem noi” pe verticală, de jos în sus, cu „picioarele” spre dreapta, centrat. Static: efectul de colorare literă cu literă nu se mai folosește în proiect (păstrat în skill). Decor: aria-hidden. */}
        {/* 2026-12-08, cerut („efectele ca la pagina contact, ori de câte ori trec, cu ierarhia”): cuvântul vertical e titlul secțiunii, deci apare cu abur pe loc */}
        <RevealFog className="noma-about-side" aria-hidden="true">
          {(SIDE_WORD[language] ?? SIDE_WORD.ro).replace(/\?$/, '')}
          <span className="noma-about-side-q">?</span>
        </RevealFog>

        {/* 2026-11-18, cerut: textul fără efectul de colorare literă cu literă (păstrat în skill: design-premium/assets/text-la-scroll). Acum e HTML normal, vizibil din start. */}
        {/* 2026-12-08: textul era static; acum e un bloc mare ca oricare altul (RevealCard: urcă din abur, se reia la fiecare trecere), ca textul „Serviciile noastre” de mai jos */}
        <RevealCard className="noma-about-intro-copy" onceOnTouch>
          <p className="noma-copy-p">{rich(t.home.nomaText1, 'nm-hl')}</p>
          <p className="noma-copy-p">{rich(t.home.nomaText2, 'nm-hl')}</p>
          <p className="noma-copy-p">{rich(t.home.nomaText3, 'nm-hl')}</p>
          <p className="noma-copy-p">{rich(t.home.nomaText4, 'nm-hl')}</p>
        </RevealCard>
      </div>
    </section>
  );
};

export default NomaAboutSection;
