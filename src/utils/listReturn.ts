/* „Înapoi la unde eram” (2026-11-16, cerut: pe pagina unui proiect, săgeata din stânga sau butonul Înapoi trebuie să ducă fix la locul din
   lista de proiecte de unde am plecat, nu sus de tot). Cardul apăsat își notează id-ul și cât de jos era în ecran (`offset`);
   la întoarcere, ScrollToTop (App.tsx) caută cardul și îl pune exact la aceeași înălțime în ecran. Se folosește O SINGURĂ dată și
   doar dacă întoarcerea vine din săgeata proiectului respectiv sau din butonul Înapoi al browserului: un click pe „Proiecte” din
   meniu rămâne o vizită nouă, de sus. */
const KEY = 'noma:list-return';
const MAX_AGE_MS = 30 * 60 * 1000;

export interface ListReturn { id: number; offset: number; t: number }

export function saveListReturn(id: number, offset: number) {
  try { sessionStorage.setItem(KEY, JSON.stringify({ id, offset, t: Date.now() } satisfies ListReturn)); } catch { /* fără spațiu de stocare: rămâne comportamentul vechi */ }
}

export function peekListReturn(): ListReturn | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as ListReturn;
    return Date.now() - v.t < MAX_AGE_MS ? v : null;
  } catch { return null; }
}

export function clearListReturn() {
  try { sessionStorage.removeItem(KEY); } catch { /* idem */ }
}
