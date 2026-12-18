import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useScrollLock } from '../utils/useScrollLock';
import { IconClose } from './PremiumIcons';
import type { Language } from '../i18n/types';
import { packageHeading, type PackageData } from '../data/packages';
import './PackageSheet.css';

/* Panoul „Vezi ce conține acest pachet” de pe /servicii (2026-12-18, cerut de Vlad: „când apasă să nu mă ducă în altă pagină, doar să se
   ridice un meniu de jos, cum am avut noi odată demult”). Mecanismul e cel vechi de pe pagina de cursuri (`.nc-drawer`, commit ed3e503):
   pe telefon o foaie care urcă de jos și acoperă ecranul; pe calculator același panou urcă de jos și se așază în mijloc. Antet fix cu
   închidere și conținut care derulează (butonul „Alege pachetul” din subsol scos la cererea lui Vlad, 2026-12-18). Pagina din spate nu derulează (useScrollLock); se închide cu X,
   Escape și click pe fundal. */
const LABELS: Record<Language, { close: string; includes: string }> = {
  ro: { close: 'Închide', includes: 'Ce include' },
  ru: { close: 'Закрыть', includes: 'Что входит' },
  en: { close: 'Close', includes: 'What it includes' },
};

type Props = { pkg: PackageData | null; language: Language; onClose: () => void };

export default function PackageSheet({ pkg, language, onClose }: Props) {
  /* `shown` ține panoul montat cât durează ieșirea; `open` pornește tranziția un cadru după montare */
  const [shown, setShown] = useState<PackageData | null>(null);
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (pkg) {
      lastFocus.current = document.activeElement as HTMLElement | null;
      setShown(pkg);
      const r = requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)));
      return () => cancelAnimationFrame(r);
    }
    setOpen(false);
    const t = window.setTimeout(() => setShown(null), 520);
    return () => window.clearTimeout(t);
  }, [pkg]);

  useScrollLock(!!shown);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); lastFocus.current?.focus?.({ preventScroll: true }); };
  }, [open, onClose]);

  if (!shown || typeof document === 'undefined') return null;
  const L = LABELS[language];
  const d = shown.details?.[language];
  const src = (file: string, w: number, ext: string) => `/pachete/${file}-${w}.${ext}`;

  return createPortal(
    <div className={`pk-sheet-backdrop${open ? ' is-open' : ''}`} onClick={onClose} data-no-swipe-back>
      <div className="pk-sheet" role="dialog" aria-modal="true" aria-label={packageHeading(shown, language)} onClick={(e) => e.stopPropagation()}>
        <header className="pk-sheet__head">
          <h2 className="pk-sheet__title">{packageHeading(shown, language)}</h2>
          <button ref={closeRef} type="button" className="pk-sheet__close" onClick={onClose} aria-label={L.close}><IconClose size={18} /></button>
        </header>
        {/* data-lenis-prevent: Lenis, oprit de useScrollLock, anulează orice rotiță de mouse de pe pagină; fără atribut conținutul panoului
            nu derula deloc pe calculator (raportat de Vlad 2026-12-18: „nu e pusă toată informația”) */}
        <div className="pk-sheet__body" data-lenis-prevent>
          {d ? (
            <>
              {d.lead && <ul className="pk-sheet__list pk-sheet__lead">{d.lead.map((x) => <li key={x}>{x}</li>)}</ul>}
              <h3 className="pk-sheet__h">{d.includesTitle}</h3>
              <ol className="pk-sheet__steps">
                {d.sections.map((s) => (
                  <li key={s.title}>
                    <h4 className="pk-sheet__step">{s.title}</h4>
                    {/* fiecare punct din interior are numele evidențiat (partea de până la „:”), cerut de Vlad 2026-12-18 */}
                    {s.items.map((it) => {
                      // eticheta e doar un început scurt de rând; o propoziție întreagă urmată de „:” (peste 60 de caractere) rămâne text obișnuit
                      const colon = s.items.length > 1 ? it.indexOf(': ') : -1;
                      const cut = colon > 60 ? -1 : colon;
                      return cut > 0
                        ? <p key={it}><strong className="pk-sheet__label">{it.slice(0, cut + 1)}</strong>{it.slice(cut + 1)}</p>
                        : <p key={it}>{it}</p>;
                    })}
                    {s.bullets && <ul className="pk-sheet__list">{s.bullets.map((x) => <li key={x}>{x}</li>)}</ul>}
                    {s.note && <p className="pk-sheet__note">{s.note}</p>}
                    {s.figures?.map((f) => (
                      <figure key={f.file} className="pk-sheet__fig">
                        {/* textul „Exemplu: …” stă DEASUPRA pozei, nu sub ea (cerut de Vlad 2026-12-18) */}
                        {f.caption && <figcaption>{f.caption}</figcaption>}
                        <picture>
                          <source type="image/avif" srcSet={`${src(f.file, 640, 'avif')} 640w, ${src(f.file, 1200, 'avif')} 1200w`} sizes="(max-width: 768px) calc(100vw - 40px), 680px" />
                          <source type="image/webp" srcSet={`${src(f.file, 640, 'webp')} 640w, ${src(f.file, 1200, 'webp')} 1200w`} sizes="(max-width: 768px) calc(100vw - 40px), 680px" />
                          <img src={src(f.file, 1200, 'webp')} alt={f.alt ?? f.caption} width={f.w} height={f.h} loading="lazy" decoding="async" />
                        </picture>
                      </figure>
                    ))}
                    {s.endNote && <p className="pk-sheet__note pk-sheet__note--end">{s.endNote}</p>}
                  </li>
                ))}
              </ol>
              {d.about && (
                <>
                  <h3 className="pk-sheet__h">{d.about.title}</h3>
                  {d.about.before.map((x) => <p key={x}>{x}</p>)}
                  <ul className="pk-sheet__list">{d.about.bullets.map((x) => <li key={x}>{x}</li>)}</ul>
                  {d.about.after.map((x) => <p key={x}>{x}</p>)}
                </>
              )}
              <h3 className="pk-sheet__h">{d.finalTitle}</h3>
              <ul className="pk-sheet__list">{d.final.map((x) => <li key={x}>{x}</li>)}</ul>
            </>
          ) : (
            <>
              <h3 className="pk-sheet__h">{L.includes}</h3>
              <ul className="pk-sheet__list">{shown.features[language].map((x) => <li key={x}>{x}</li>)}</ul>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
