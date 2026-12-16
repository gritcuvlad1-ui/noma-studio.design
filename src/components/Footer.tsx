import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage, withLang } from '../i18n/LanguageContext';
import './Footer.css';
import FaIcon from './FaIcon';
import { ANALYTICS_ENABLED, COOKIE_SETTINGS_EVENT } from '../lib/analytics';

const BUILD_YEAR = new Date().getFullYear();

const Footer = () => {
  const { t, language } = useLanguage();
  /* 2026-12-07 (Vlad: „de ce atât de greu se accesează linkurile din footer?”): erau <a href> simple, deci fiecare apăsare reîncărca tot site-ul
     (măsurat: 28 de fișiere, 431 KB, ecran alb, animațiile de intrare de la capăt), pe când meniul schimbă pagina pe loc. Acum sunt <Link>,
     ca în meniu. Un link către pagina pe care ești deja nu mai are ce schimba, deci te duce sus, cum făcea reîncărcarea. */
  const { pathname } = useLocation();
  const samePageTop = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const to = new URL(e.currentTarget.href).pathname.replace(/\/$/, '') || '/';
    if (to === (pathname.replace(/\/$/, '') || '/')) window.scrollTo({ top: 0 });
  };
  // anul din „©”: pagina e generată la build, deci pornește cu anul build-ului și se corectează singur în browser (fără nepotrivire la hidratare)
  const [year, setYear] = useState(BUILD_YEAR);
  useEffect(() => { setYear(new Date().getFullYear()); }, []);

  return (
    <footer className="site-footer">
      <div className="footer-inner">

        <div className="footer-contact">
          <h2 className="footer-contact-title">{t.footer.contactTitle}</h2>
          <p className="footer-contact-desc">
            {t.footer.contactDesc}
          </p>

          <div className="contact-items">
            <a href="tel:+37362167165" className="contact-item">
              <div className="contact-icon">
                <FaIcon name="phone" />
              </div>
              <span className="contact-value">+373 62 167 165</span>
            </a>

            <a href="mailto:office@noma.md" className="contact-item">
              <div className="contact-icon">
                <FaIcon name="envelope" />
              </div>
              <span className="contact-value">office@noma.md</span>
            </a>

            <a
              href="https://maps.google.com/?q=%C8%98os.+H%C3%AEnce%C8%99ti+104,+Chi%C8%99in%C4%83u,+Moldova"
              target="_blank"
              rel="noopener noreferrer"
              className="contact-item"
            >
              <div className="contact-icon">
                <FaIcon name="location-dot" />
              </div>
              {/* doar strada: orașul e deja în titlul de deasupra ("Design Chișinău").
                  `t.overlay.location` (cu orașul) rămâne pt. meniul de pe telefon. */}
              <span className="contact-value">{t.contact.visitAddress.split('\n')[0]}</span>
            </a>
          </div>
        </div>

        <div className="footer-links-grid">

          {/* 3 coloane (Companie, Resurse, Legal), mereu deschise, pe orice lățime (2026-10-14, cerut de Vlad:
              „în footer nu trebuie să avem acordionul pe mobil”). Titlurile sunt
              titluri simple, nu butoane: nu mai deschid/închid nimic. */}
          <section className="footer-section" aria-labelledby="footer-company-h">
            <h3 className="footer-heading" id="footer-company-h">{t.footer.company}</h3>
            <ul className="footer-links">
              <li><Link to={withLang('/', language)} onClick={samePageTop}>{t.footer.home}</Link></li>
              <li><Link to={withLang('/servicii', language)} onClick={samePageTop}>{t.footer.services}</Link></li>
              <li><Link to={withLang('/portofoliu', language)} onClick={samePageTop}>{t.footer.projects}</Link></li>
              <li><Link to={withLang('/despre', language)} onClick={samePageTop}>{t.nav.about}</Link></li>
              <li><Link to={withLang('/contact', language)} onClick={samePageTop}>{t.footer.contact}</Link></li>
            </ul>
          </section>

          <section className="footer-section" aria-labelledby="footer-resources-h">
            <h3 className="footer-heading" id="footer-resources-h">{t.footer.resources}</h3>
            <ul className="footer-links">
              <li><Link to={withLang('/blog', language)} onClick={samePageTop}>{t.nav.blog}</Link></li>
              <li><Link to={withLang('/intrebari-frecvente', language)} onClick={samePageTop}>{t.footer.faq}</Link></li>
            </ul>
          </section>

          {/* 2026-11-17, cerut: coloană „Legal” cu cele 3 linkuri (înainte stăteau în colțul din dreapta jos); „Setări cookie” stă tot aici */}
          <section className="footer-section footer-section--legal" aria-labelledby="footer-legal-h">
            <h3 className="footer-heading" id="footer-legal-h">{t.footer.legal}</h3>
            <ul className="footer-links">
              <li><Link to={withLang('/privacy', language)} onClick={samePageTop}>{t.footer.privacy}</Link></li>
              <li><Link to={withLang('/cookies', language)} onClick={samePageTop}>{t.footer.cookiePolicy}</Link></li>
              <li><Link to={withLang('/terms', language)} onClick={samePageTop}>{t.footer.terms}</Link></li>
              {ANALYTICS_ENABLED && (
                <li>
                  <button type="button" className="footer-cookie-btn" onClick={() => window.dispatchEvent(new Event(COOKIE_SETTINGS_EVENT))}>
                    {t.footer.cookieSettings}
                  </button>
                </li>
              )}
            </ul>
          </section>

        </div>

        <div className="footer-social">
          <a href="https://www.instagram.com/noma.design.srl/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
            <FaIcon name="instagram" />
          </a>
          <a href="https://www.facebook.com/mihaela.borta.2025" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
            <FaIcon name="facebook-f" />
          </a>
          <a href="https://www.tiktok.com/@mihaelaborta10" target="_blank" rel="noopener noreferrer" aria-label="TikTok">
            <FaIcon name="tiktok" />
          </a>
        </div>

        {/* „© anul curent NOMA Design” la mijloc; linkurile legale au acum coloana lor, „Legal”, mai sus */}
        <div className="footer-bottom">
          <p className="footer-copy">&copy; {year} NOMA Design</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;