/* „Înapoi de unde am venit” (2026-11-16, cerut: săgeata din pagina unui proiect trebuie să ducă înapoi la pagina din care ai intrat, home
   sau Proiecte, la aceeași poziție, nu mereu la Proiecte). Două bucăți:
   - `leave`: la ORICE click (captură, înainte de navigare) notez pagina curentă și cât era derulată;
   - `origin`: când ajung pe un proiect dintr-o pagină care nu e proiect, `leave` devine `origin` și rămâne cât timp navighez între proiecte.
   Săgeata din proiect duce la `origin.path`; la sosire, ScrollToTop (App.tsx) pune pagina la `origin.y` (sau, pentru lista de proiecte,
   cardul exact, vezi listReturn.ts). Originea se șterge la prima pagină care nu e proiect. Persistă în `sessionStorage`
   (supraviețuiește reîncărcării paginii proiectului). Fără ea (intrare directă pe adresă): săgeata duce la Proiecte, ca înainte. */
const LEAVE = 'noma:leave';
const ORIGIN = 'noma:origin';
const LEAVE_MAX_AGE_MS = 15 * 1000;

export interface Origin { path: string; y: number }
interface Leave extends Origin { t: number }

/* pagina unui proiect = /portofoliu/<slug>; /portofoliu/comercial e lista de design comercial, NU un proiect */
export const DETAIL_RE = /(^|\/)portofoliu\/(?!comercial\/?$)[^/]+\/?$/;

const read = <T,>(key: string): T | null => {
  try { const raw = sessionStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : null; } catch { return null; }
};
const write = (key: string, v: unknown) => { try { sessionStorage.setItem(key, JSON.stringify(v)); } catch { /* fără stocare: rămâne comportamentul vechi */ } };

export function saveLeave() {
  write(LEAVE, { path: window.location.pathname, y: Math.round(window.scrollY), t: Date.now() } satisfies Leave);
}

/** Pagina din care tocmai am plecat, dacă plecarea e recentă */
export function peekLeave(): Origin | null {
  const v = read<Leave>(LEAVE);
  return v && Date.now() - v.t < LEAVE_MAX_AGE_MS ? { path: v.path, y: v.y } : null;
}

export const saveOrigin = (o: Origin) => write(ORIGIN, o);
export const peekOrigin = (): Origin | null => read<Origin>(ORIGIN);
export function clearOrigin() { try { sessionStorage.removeItem(ORIGIN); } catch { /* idem */ } }
