/* ═══════════════════════════════════════════════════════════════
   Teste automate NOMA: `npm test` (adăugate 2026-12-06, din șablonul site-starter).

   `npm test`        build de producție proaspăt + scripts/serve.mjs (ca Vercel) pe portul 4184,
                     apoi tests/ pe 4 ecrane. Build-ul rescrie dist/, adică și ce se vede pe 4173.
   `npm run test:rapid`  fără build: servește dist/ așa cum e acum, doar laptop + telefon 375.
   Pe live (doar citește pagini):  BASE_URL=https://noma.md npm test

   NU rula testele pe `vite preview` (4173): răspunde cu pagina principală la orice adresă,
   deci canonical și 404 pică fals. De aceea testele își pornesc serverul lor.
   Un singur ecran:  npm test -- --project=iphone-webkit      Raport: npx playwright show-report
═══════════════════════════════════════════════════════════════ */
import { defineConfig, devices } from '@playwright/test';

const PORT = 4184;
const LOCAL = `http://localhost:${PORT}`;
const BASE_URL = (process.env.BASE_URL || LOCAL).replace(/\/$/, '');
const serve = `PORT=${PORT} node scripts/serve.mjs`;

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: BASE_URL, trace: 'retain-on-failure', screenshot: 'only-on-failure' },

  projects: [
    { name: 'laptop', use: { browserName: 'chromium', viewport: { width: 1440, height: 774 } } },
    { name: 'telefon-375', use: { browserName: 'chromium', viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 } },
    { name: 'telefon-360', use: { browserName: 'chromium', viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 } },
    /* motorul Safari; tremurul la derulare și culoarea barelor se văd doar pe iPhone real */
    { name: 'iphone-webkit', use: { ...devices['iPhone 13'] } },
  ],

  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: process.env.SKIP_BUILD ? serve : `npm run build && ${serve}`,
        url: LOCAL,
        reuseExistingServer: false,
        timeout: 420_000,
        stdout: 'ignore',
      },
});
