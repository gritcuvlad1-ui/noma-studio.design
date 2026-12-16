/* Homepage: secțiunile stau lipite pe loc (RiseLayer, `.home-rise-layer`), iar următoarea urcă peste ele. Un bloc dintr-o secțiune acoperită
   rămâne, ca poziție, în ecran, deci nici observatorul de vizibilitate, nici `getBoundingClientRect` nu-l văd „ieșit”: la coborâre apărea cu
   efect, dar la URCARE, când secțiunea de deasupra se descoperă, blocul era deja apărut (2026-12-08, Vlad: „efectele apar doar de sus în jos,
   dar de jos în sus?”). Linia de acoperire = marginea de sus a stratului următor: ce e sub ea nu se vede. În afara unui strat lipit: +∞. */
export function coverLine(el: Element): number {
  const layer = el.closest('.home-rise-layer');
  const next = layer?.nextElementSibling;
  return next ? next.getBoundingClientRect().top : Infinity;
}
