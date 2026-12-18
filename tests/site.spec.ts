/* Verificări care trebuie să treacă pe ORICE site făcut din șablon, pe fiecare pagină din sitemap.
   Fiecare regulă vine din CLAUDE.md global sau dintr-un skill; lângă ea e scris de unde.
   Un test pică doar pentru ceva obiectiv (eroare, text lipsă, derulare orizontală), nu pentru gust.
   Site-ul clientului își adaugă testele lui în fișiere separate din tests/ (formular, galerie, meniu). */
import { test, expect, type Page } from '@playwright/test';

/* Paginile se iau din sitemap-ul servit: o pagină nouă intră singură în teste. */
async function rute(request: import('@playwright/test').APIRequestContext): Promise<string[]> {
  const r = await request.get('/sitemap.xml');
  expect(r.status(), 'sitemap.xml există').toBe(200);
  const locs = [...(await r.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname || '/');
  expect(locs.length, 'sitemap-ul are pagini').toBeGreaterThan(0);
  return [...new Set(locs)];
}

const numai = (texte: string[], re: RegExp) => texte.filter((t) => re.test(t));

/* ── 1. HTML-ul pregenerat, fără JavaScript (ce văd Google și AI-urile). O singură dată, nu pe fiecare ecran. ── */
test.describe('HTML pregenerat și SEO', () => {
  test.beforeEach(({}, info) => {
    test.skip(info.project.name !== 'laptop', 'se verifică o dată, pe cereri simple');
  });

  test('fiecare pagină din sitemap: 200, un H1, titlu, descriere, canonical, schema', async ({ request, baseURL }) => {
    test.setTimeout(300_000);
    for (const ruta of await rute(request)) {
      await test.step(ruta, async () => {
        const r = await request.get(ruta);
        expect.soft(r.status(), `${ruta}: răspuns`).toBe(200);
        const html = await r.text();

        /* /seo: UN H1, prezent în HTML-ul pregenerat, nu doar după JavaScript */
        expect.soft((html.match(/<h1[\s>]/g) || []).length, `${ruta}: exact un <h1> în HTML-ul brut`).toBe(1);

        const titlu = (html.match(/<title[^>]*>([^<]*)<\/title>/) || [])[1] || '';
        expect.soft(titlu.length, `${ruta}: titlu „${titlu}” (țintă 50–60, admis 25–65)`).toBeGreaterThanOrEqual(25);
        expect.soft(titlu.length, `${ruta}: titlu prea lung „${titlu}”`).toBeLessThanOrEqual(65);

        const descriere = (html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/) || [])[1] || '';
        expect.soft(descriere.length, `${ruta}: descriere (țintă 150–160, admis 70–165)`).toBeGreaterThanOrEqual(70);
        /* Lungimea contează doar unde omul alege după descriere. La paginile juridice (termeni, confidențialitate,
           cookie-uri) Google taie textul fără nicio pierdere, deci nu se verifică (decis cu Vlad, 2026-12-06).
           Un text mai lung nu scade poziția: se pierde doar ce e după ~155 de caractere, deci esențialul stă la început. */
        const juridica = /\/(terms|termeni|privacy|confidentialitate|cookies|cookie)$/.test(ruta);
        if (!juridica) expect.soft(descriere.length, `${ruta}: descriere peste 165 de caractere; ce e după ~155 nu se vede în Google`).toBeLessThanOrEqual(165);

        /* canonical autoreferențial */
        const canonical = (html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]*)"/) || [])[1] || '';
        expect.soft(canonical, `${ruta}: canonical există`).not.toBe('');
        if (canonical) expect.soft(new URL(canonical, baseURL).pathname.replace(/\/$/, '') || '/', `${ruta}: canonical arată spre sine`).toBe(ruta.replace(/\/$/, '') || '/');

        /* schema JSON-LD pe fiecare pagină, validă */
        const blocuri = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
        expect.soft(blocuri.length, `${ruta}: are schema JSON-LD`).toBeGreaterThan(0);
        for (const b of blocuri) expect.soft(() => JSON.parse(b), `${ruta}: JSON-LD valid`).not.toThrow();

        /* robots: o pagină din sitemap nu are noindex */
        expect.soft(/<meta[^>]+name="robots"[^>]+noindex/i.test(html), `${ruta}: fără noindex`).toBe(false);
        expect.soft(/<html[^>]+lang="[a-z]{2}/.test(html), `${ruta}: <html lang>`).toBe(true);
      });
    }
  });

  test('robots.txt, llms.txt și 404 real', async ({ request }) => {
    const robots = await request.get('/robots.txt');
    expect(robots.status()).toBe(200);
    expect(await robots.text(), 'robots.txt trimite la sitemap').toMatch(/Sitemap:\s*http/i);
    expect((await request.get('/llms.txt')).status(), 'llms.txt există').toBe(200);
    /* o adresă inexistentă răspunde 404, nu 200 cu pagina principală (soft 404) */
    expect((await request.get('/pagina-care-nu-exista-xyz')).status(), '404 real').toBe(404);
  });
});

/* ── 2. Fiecare pagină, în browser, pe fiecare ecran. ── */
async function deschide(page: Page, ruta: string) {
  const erori: string[] = [];
  await page.addInitScript(() => {
    const w = window as unknown as { __cls: number };
    w.__cls = 0;
    try {
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) w.__cls += e.value;
      }).observe({ type: 'layout-shift', buffered: true });
    } catch { /* motorul Safari nu raportează layout-shift: acolo rămâne 0 */ }
  });
  page.on('console', (m) => m.type() === 'error' && erori.push(`consolă: ${m.text()}`));
  page.on('pageerror', (e) => erori.push(`eroare JS: ${e.message}`));
  page.on('response', (r) => {
    if (r.status() >= 400 && new URL(r.url()).origin === new URL(page.url() || r.url()).origin) erori.push(`${r.status()} ${r.url()}`);
  });
  await page.goto(ruta, { waitUntil: 'load' });
  await page.waitForLoadState("networkidle", { timeout: 4000 }).catch(() => {});
  return erori;
}

test('fiecare pagină: fără erori, fără derulare orizontală, poze și câmpuri corecte', async ({ page, request }, info) => {
  test.setTimeout(900_000); // NOMA are 88 de pagini în sitemap
  const telefon = info.project.name !== 'laptop';
  for (const ruta of await rute(request)) {
    await test.step(ruta, async () => {
      const erori = await deschide(page, ruta);
      expect.soft(erori, `${ruta}: erori în consolă sau resurse lipsă`).toEqual([]);

      /* un singur H1 vizibil și după ce pornește JavaScript-ul */
      expect.soft(await page.locator('h1').count(), `${ruta}: un singur H1 după hidratare`).toBe(1);

      /* nimic nu iese din ecran pe orizontală */
      const lat = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, ecran: window.innerWidth }));
      expect.soft(lat.doc, `${ruta}: derulare orizontală (${lat.doc} px pe ecran de ${lat.ecran} px)`).toBeLessThanOrEqual(lat.ecran + 1);

      /* /imagini: fiecare poză are width, height (fără salturi de pagină) și alt */
      const poze = await page.evaluate(() =>
        [...document.querySelectorAll('img')].map((i) => ({
          src: (i.currentSrc || i.src).split('/').pop() || '',
          dim: i.hasAttribute('width') && i.hasAttribute('height'),
          alt: i.hasAttribute('alt'),
          rupta: i.complete && i.naturalWidth === 0 && !!i.currentSrc,
        })),
      );
      /* NOMA: galeriile își rezervă locul din CSS (cutii cu proporție fixă), nu prin atributele width/height.
         Măsurat 2026-12-06: 61 de pagini au poze fără atribute, dar saltul paginii (CLS) e 0,000–0,005.
         De aceea aici se măsoară saltul real, la încărcare și la derulare; pragul „bun” al Google e 0,1. */
      /* derulare în ritm de om (700 px la 300 ms); o derulare mult mai rapidă umflă cifra și nu seamănă cu un cititor */
      for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, 700); await page.waitForTimeout(300); }
      const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls ?? 0);
      expect.soft(cls, `${ruta}: salt de pagină (CLS ${cls.toFixed(3)})`).toBeLessThan(0.1);
      expect.soft(poze.filter((p) => !p.alt).map((p) => p.src), `${ruta}: poze fără alt`).toEqual([]);
      expect.soft(poze.filter((p) => p.rupta).map((p) => p.src), `${ruta}: poze care nu se încarcă`).toEqual([]);

      /* iOS mărește pagina la câmpuri sub 16 px */
      if (telefon) {
        const mici = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>('input:not([type=checkbox]):not([type=radio]):not([type=hidden]), select, textarea')]
            .filter((e) => e.offsetParent !== null && parseFloat(getComputedStyle(e).fontSize) < 16)
            .map((e) => `${e.tagName.toLowerCase()}[name=${e.getAttribute('name')}] ${getComputedStyle(e).fontSize}`),
        );
        expect.soft(mici, `${ruta}: câmpuri sub 16 px pe telefon`).toEqual([]);
      }
    });
  }
});

/* ── 3. Regula „Apăsare”: nimic nu se micșorează și nu se estompează când ții apăsat. ── */
test('nicio regulă :active care micșorează sau estompează', async ({ page, request }) => {
  test.setTimeout(600_000);
  const gasite = new Set<string>();
  for (const ruta of await rute(request)) {
    await page.goto(ruta, { waitUntil: 'load' });
    const reguli = await page.evaluate(() => {
      const out: string[] = [];
      const umbla = (lista: CSSRuleList) => {
        for (const r of Array.from(lista)) {
          if ('cssRules' in r && !(r instanceof CSSStyleRule)) umbla((r as CSSGroupingRule).cssRules);
          if (!(r instanceof CSSStyleRule) || !r.selectorText.includes(':active')) continue;
          const t = r.style.transform + ' ' + r.style.getPropertyValue('scale');
          const m = t.match(/scale[XY]?\(\s*([\d.]+)/) || t.trim().match(/^([\d.]+)/);
          const micsoreaza = !!m && parseFloat(m[1]) < 1;
          const op = r.style.opacity;
          const estompeaza = op !== '' && parseFloat(op) < 1;
          if (micsoreaza || estompeaza) out.push(`${r.selectorText} { ${micsoreaza ? 'transform/scale: ' + t.trim() : ''}${estompeaza ? ' opacity: ' + op : ''} }`);
        }
      };
      for (const s of Array.from(document.styleSheets)) {
        try { umbla(s.cssRules); } catch { /* foaie de pe alt domeniu */ }
      }
      return out;
    });
    reguli.forEach((r) => gasite.add(r));
  }
  expect([...gasite], 'reguli :active interzise (vezi /design-premium, regula „Apăsare”)').toEqual([]);
});

/* ── 4. Navigarea de bază: fiecare link din meniu duce la o pagină care răspunde. ── */
test('linkurile din meniu și din subsol duc la pagini care există', async ({ page, request }) => {
  test.setTimeout(300_000);
  await page.goto('/', { waitUntil: 'load' });
  const linkuri = await page.evaluate(() =>
    [...new Set([...document.querySelectorAll<HTMLAnchorElement>('header a[href], footer a[href]')].map((a) => a.href))].filter((h) => h.startsWith(location.origin)),
  );
  expect(linkuri.length, 'există linkuri interne în meniu sau subsol').toBeGreaterThan(0);
  const rupte: string[] = [];
  for (const l of linkuri) {
    const s = (await request.get(l)).status();
    if (s >= 400) rupte.push(`${s} ${l}`);
  }
  expect(numai(rupte, /./), 'linkuri rupte').toEqual([]);
});

/* 2026-12-18 (Vlad, telefon): „puțin într-o parte mă bagă în proiect, dar nu se deschide meniul” și „câteodată trebuie să apăs de 2 ori”.
   1) colțul din dreapta sus al ecranului și marginea de lângă buton deschid meniul, nu proiectul de sub bară;
   2) o apăsare făcută înainte ca scripturile să se încarce (aici întârziate cu 2,5 s) deschide meniul după încărcare, fără a doua apăsare. */
test.describe('hamburger pe telefon', () => {
  test.skip(({ viewport }) => !viewport || viewport.width > 992, 'doar pe telefon');

  test('zona de atingere ajunge până la marginile ecranului', async ({ page }) => {
    await page.goto('/');
    await page.waitForFunction(() => (window as unknown as { __nomaReady?: boolean }).__nomaReady === true);
    const w = page.viewportSize()!.width;
    for (const [x, y] of [[w - 3, 3], [w - 3, 58], [w - 68, 30], [w - 40, 28]]) {
      const hit = await page.evaluate(([px, py]) => !!document.elementFromPoint(px, py)?.closest('.burger-btn'), [x, y]);
      expect(hit, `punctul ${x},${y} trebuie să fie al hamburgerului`).toBe(true);
    }
    const lang = await page.evaluate((px) => !!document.elementFromPoint(px, 28)?.closest('.lang-switcher'), w - 100);
    expect(lang, 'butonul de limbi rămâne al lui').toBe(true);
  });

  test('prima apăsare deschide meniul și înainte de încărcarea scripturilor', async ({ page }) => {
    await page.route(/\.js(\?|$)/, async (route) => { await new Promise((r) => setTimeout(r, 2500)); await route.continue(); });
    await page.goto('/', { waitUntil: 'commit' });
    const burger = page.locator('.burger-btn');
    await burger.waitFor({ state: 'visible' });
    expect(await page.evaluate(() => (window as unknown as { __nomaReady?: boolean }).__nomaReady), 'apăsarea are loc înainte de React').toBeFalsy();
    await burger.click();
    await expect(page.locator('.noma-header')).toHaveClass(/nav-open/, { timeout: 15000 });
  });
});
