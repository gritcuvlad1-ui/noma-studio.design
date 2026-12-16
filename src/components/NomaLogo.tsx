import { useId } from 'react';
import type React from 'react';
/* Logo „noma studio design” RECREAT ca vector, fix după poza trimisă de Vlad (2026-10-30).
   Poza are doar 121px lățime, iar trasarea automată o făcea blobby și ștergea textul
   subțire, deci cuvântul „noma” e construit geometric, cu dimensiunile MĂSURATE pe poză
   (litere de 24px înălțime, trăsătură de ~9px, goluri de ~3px între bare, `a` = inel cu
   baston drept pe dreapta). FĂRĂ „studio design” (2026-10-30, cerut de Vlad: doar
   cuvântul „noma”, mai mare); sub-titlul era Jost Light, vezi ~/tools/arhiva-noma. Alb pe transparent: culoarea vine din `currentColor`.
   Reutilizabil pe alte proiecte: ~/tools/arhiva-noma/navbar-logo-centrat/ */
/* `vertical` (2026-11-11, wordmark „noma design” pe verticală, secțiunea NOMA Design): același desen, rotit cu +90° (se citește de sus în jos, cerut de Vlad),
   cu viewBox-ul rotit odată cu el (-95 25 27 121 = 25 68 121 27 rotit), deci fără transformări CSS și fără cutie goală. */
/* `design` (2026-11-11): adaugă după „noma” cuvântul „design” în Playfair Display Italic real (familie separată în index.html), luminat,
   pe ACEEAȘI linie de bază (y=93) și cu literele mici ceva mai mici decât cele din logo, cerut de Vlad („design puțin mai mic, e prea mare”): x-height .514em × 38 ≈ 19.5, față de 23-25 la logo.
   Totul într-un singur SVG, deci aliniere exactă la orice mărime, și pe verticală (rotit odată cu logoul). */
/* `outline` (2026-12-08): grosimea ramei, în unități de desen (logoul are 27 pe înălțime). 0.3 = rama foarte fină de până acum; navbarul
   cere 0.9, ca logoul NEGRU să se citească și peste poze închise. */
const NomaLogo = ({ className, vertical = false, design = false, outline = 0.3 }: { className?: string; vertical?: boolean; design?: boolean; outline?: number }) => {
  const fid = `nl-ol-${useId().replace(/:/g, '')}`;
  return (
  <svg
    className={className}
    viewBox={design ? (vertical ? '-106 25 51 241' : '25 55 241 51') : vertical ? '-95 25 27 121' : '25 68 121 27'}
    role="img"
    aria-label="NOMA studio design"
    xmlns="http://www.w3.org/2000/svg"
    style={design ? { overflow: 'visible' } : undefined}
  >
    {/* Fiecare literă în grupul ei (`nl-letter`), ca să poată „dansa” separat la hover
        (Navbar.css, `.nl-dance`, 2026-10-31). `--d` = întârzierea după poziția literei:
        (x − 25) / 121 × 0.3s, ca pe productionportugal.com. */}
    {/* Ramă foarte fină (2026-10-31, ca la linkurile din navbar): forma literelor lărgită cu
        0.3 unități (~0.4px pe ecran), colorată în `--logo-outline` (Navbar.css) și pusă SUB
        literă. Filtru, nu o copie mai lată a liniilor: o copie n-ar avea ramă la capetele
        drepte ale beţelor. Fără `--logo-outline` rama e transparentă. */}
    <defs>
      {design && (
        <filter id={`${fid}-glow`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="1.7" result="g1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="g2" />
          <feComponentTransfer in="g2" result="g2b"><feFuncA type="linear" slope="0.55" /></feComponentTransfer>
          <feMerge><feMergeNode in="g2b" /><feMergeNode in="g1" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      )}
      <filter id={fid} x="-5%" y="-10%" width="110%" height="120%">
        <feMorphology in="SourceAlpha" operator="dilate" radius={outline} result="wide" />
        <feFlood className="nl-flood" result="ink" />
        <feComposite in="ink" in2="wide" operator="in" result="ring" />
        <feMerge>
          <feMergeNode in="ring" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <g fill="none" stroke="currentColor" strokeWidth="9" filter={`url(#${fid})`} transform={vertical ? 'rotate(90)' : undefined}>
      <g className="nl-letter" style={{ '--d': '0.01s' } as React.CSSProperties}>
        <path d="M33.5 93V80.5A6 6 0 0 1 45.5 80.5V93" />
      </g>
      {/* o */}
      <g className="nl-letter" style={{ '--d': '0.08s' } as React.CSSProperties}>
        <circle cx="65.5" cy="82" r="8" />
      </g>
      {/* m */}
      <g className="nl-letter" style={{ '--d': '0.14s' } as React.CSSProperties}>
        <path d="M86 93V80.25A5.75 5.75 0 0 1 97.5 80.25V93M97.5 80.25A5.75 5.75 0 0 1 109 80.25V93" strokeWidth="8.6" />
      </g>
      {/* a: inel + baston drept pe dreapta */}
      <g className="nl-letter" style={{ '--d': '0.24s' } as React.CSSProperties}>
        <circle cx="129.5" cy="82" r="8" />
        <path d="M137.9 70V93" />
      </g>
    </g>
    {design && (
      <g transform={vertical ? 'rotate(90)' : undefined}>
        <text
          x="156"
          y="93"
          fill="var(--nl-design-fill, currentColor)"
          fontFamily="'Playfair Design Italic', 'Playfair Display', serif"
          fontStyle="italic"
          fontWeight={500}
          fontSize="38"
          letterSpacing="0.4"
          filter={`url(#${fid}-glow)`}
        >
          design
        </text>
      </g>
    )}
  </svg>
  );
};

export default NomaLogo;
