import { useEffect } from 'react';

/* UN SINGUR hook care blochează derularea paginii cât e deschis un strat (lightbox de poză, player de clip, modal).
   Înainte erau două copii identice (PhotoMarquee.tsx, CursLanding.tsx) și un lightbox (/servicii) fără nicio blocare:
   fundalul se mișca cu rotița (audit 2026-11-02). Reguli: ~/.claude/skills/design-premium/references/overlay-scroll-lock.md
   - `html` ȘI `body` cu overflow:hidden: doar `body` lăsa tastatura (PageDown) să deruleze fundalul;
   - Lenis oprit (derulează programatic, overflow:hidden nu-l oprește); pe telefon e undefined ⇒ no-op;
   - contor: două straturi deschise odată nu se deblochează unul pe altul;
   - poziția paginii nu se atinge (nu `position: fixed`): nu există salt la deschidere sau închidere;
   - `html { scrollbar-gutter: stable }` (index.css) ⇒ dispariția barei de derulare nu mută nimic;
   - pe telefon stratul are `touch-action: none` în CSS (degetul nu mai inițiază panning-ul paginii). */
let locks = 0;
let saved: { html: string; body: string } | null = null;

export const useScrollLock = (active: boolean) => {
  useEffect(() => {
    if (!active) return;
    const html = document.documentElement.style;
    const body = document.body.style;
    if (locks++ === 0) {
      saved = { html: html.overflow, body: body.overflow };
      html.overflow = 'hidden';
      body.overflow = 'hidden';
      window.__lenis?.stop();
    }
    return () => {
      if (--locks === 0 && saved) {
        html.overflow = saved.html;
        body.overflow = saved.body;
        window.__lenis?.start();
        saved = null;
      }
    };
  }, [active]);
};
