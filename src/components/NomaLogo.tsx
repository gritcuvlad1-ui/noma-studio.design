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
/* `outline`: grosimea ramei, în unități de desen (logoul are 27 pe înălțime). `outlinePhone` (2026-12-17, Vlad: „mai subțire, vă rog,
   pe telefon”): grosimea până la 768 px lățime de ecran; fără el, rama e aceeași peste tot.
   Pe telefon rama nu coboară sub un pixel de ecran (0,34 unități la logoul de 27 px pe ecran 3×): la 0,18 liniile drepte (piciorul lui
   „a”) ieșeau mai luminoase decât curbele, fiindcă o linie dreaptă umple un rând de pixeli, iar curba se împarte pe două (Vlad: „rămcuța
   de la «a», la piciorul lui, e mai groasă, ceva e buguit”). Finețea vine din opacitate: `--logo-outline-phone-opacity` (Navbar.css, 0,55).
   Rama e desenată GEOMETRIC din 2026-12-17: sub fiecare literă, aceeași linie mai lată cu 2 × grosimea, în `--logo-outline`, cu capetele
   drepte prelungite cu grosimea (altfel bețele n-ar avea ramă jos). Înainte era un filtru SVG; respinse: `feMorphology` (în Safari raza
   sub un pixel se rotunjește la 0 și rama dispare pe iPhone) și estompare + prag (Safari are o grosime minimă, Chrome o pierde sub
   ~0,2 unități). O linie vectorială se desenează corect la orice grosime, în orice browser. Fără `--logo-outline` rama e transparentă. */
type Letter = { d: string; w: number; circles?: [number, number, number][]; path?: (e: number) => string };
const LETTERS: Letter[] = [
  { d: '0.01s', w: 9, path: (e) => `M33.5 ${93 + e}V80.5A6 6 0 0 1 45.5 80.5V${93 + e}` },
  { d: '0.08s', w: 9, circles: [[65.5, 82, 8]] },
  { d: '0.14s', w: 8.6, path: (e) => `M86 ${93 + e}V80.25A5.75 5.75 0 0 1 97.5 80.25V${93 + e}M97.5 80.25A5.75 5.75 0 0 1 109 80.25V${93 + e}` },
  /* a: inel + baston drept pe dreapta */
  { d: '0.24s', w: 9, circles: [[129.5, 82, 8]], path: (e) => `M137.9 ${70 - e}V${93 + e}` },
];
const shapes = (l: Letter, e: number) => (
  <>
    {l.circles?.map(([cx, cy, r]) => <circle key={cx} cx={cx} cy={cy} r={r} />)}
    {l.path && <path d={l.path(e)} />}
  </>
);
const NomaLogo = ({ className, vertical = false, design = false, outline = 0.3, outlinePhone }: { className?: string; vertical?: boolean; design?: boolean; outline?: number; outlinePhone?: number }) => {
  const fid = `nl-ol-${useId().replace(/:/g, '')}`;
  const rings: [number, string | undefined][] = outlinePhone != null ? [[outline, 'nl-ol-d'], [outlinePhone, 'nl-ol-p']] : [[outline, undefined]];
  return (
  <svg
    className={className}
    viewBox={design ? (vertical ? '-106 25 51 241' : '25 55 241 51') : vertical ? '-95 25 27 121' : '25 68 121 27'}
    role="img"
    aria-label="NOMA studio design"
    xmlns="http://www.w3.org/2000/svg"
    style={design ? { overflow: 'visible' } : undefined}
  >
    <defs>
      {design && (
        <filter id={`${fid}-glow`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="1.7" result="g1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="g2" />
          <feComponentTransfer in="g2" result="g2b"><feFuncA type="linear" slope="0.55" /></feComponentTransfer>
          <feMerge><feMergeNode in="g2b" /><feMergeNode in="g1" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      )}
      {outlinePhone != null && <style>{'.nl-ol-p{display:none}@media (max-width:768px){.nl-ol-d{display:none}.nl-ol-p{display:inline;stroke-opacity:var(--logo-outline-phone-opacity,1)}}'}</style>}
    </defs>
    {/* Fiecare literă în grupul ei (`nl-letter`), ca să poată „dansa” separat la hover (Navbar.css, `.nl-dance`, 2026-10-31), cu rama ei
        cu tot. `--d` = întârzierea după poziția literei: (x − 25) / 121 × 0.3s, ca pe productionportugal.com. */}
    <g fill="none" stroke="currentColor" transform={vertical ? 'rotate(90)' : undefined}>
      {LETTERS.map((l) => (
        <g key={l.d} className="nl-letter" strokeWidth={l.w} style={{ '--d': l.d } as React.CSSProperties}>
          {rings.map(([r, cls]) => (
            <g key={cls ?? 'one'} className={cls} stroke="var(--logo-outline, transparent)" strokeWidth={l.w + 2 * r}>
              {shapes(l, r)}
            </g>
          ))}
          {shapes(l, 0)}
        </g>
      ))}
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
