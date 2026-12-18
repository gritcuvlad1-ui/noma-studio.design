import { useState, useEffect, useRef, useCallback } from 'react';
import { colorUnder, luminance, LIGHT_ABOVE } from '../utils/heroTone';
import { useLanguage } from '../i18n/LanguageContext';
import './MessengerWidget.css';
import FaIcon, { type FaIconName } from './FaIcon';

/* ─────────────────────────────────────────────── */
/*  Types                                          */
/* ─────────────────────────────────────────────── */
interface Channel {
  key: 'phone' | 'whatsapp' | 'viber' | 'telegram';
  href: string;
  icon: FaIconName;
  labelKey: keyof ReturnType<typeof useLanguage>['t']['messenger'];
  rel: string;
  target?: string;
  // "Telefon" se traduce (tooltipKey); WhatsApp/Viber/Telegram sunt nume de
  // brand, identice in orice limba - raman string literal (tooltip).
  tooltip?: string;
  tooltipKey?: keyof ReturnType<typeof useLanguage>['t']['messenger'];
}

const CHANNELS: Channel[] = [
  {
    key: 'phone',
    href: 'tel:+37362167165',
    icon: 'phone',
    labelKey: 'callLabel',
    rel: 'nofollow',
    tooltipKey: 'phoneLabel',
  },
  {
    key: 'whatsapp',
    href: 'https://wa.me/37362167165',
    icon: 'whatsapp',
    labelKey: 'whatsappLabel',
    rel: 'noopener noreferrer nofollow',
    target: '_blank',
    tooltip: 'WhatsApp',
  },
  {
    key: 'viber',
    href: 'viber://chat?number=%2B37362167165',
    icon: 'viber',
    labelKey: 'viberLabel',
    rel: 'nofollow',
    tooltip: 'Viber',
  },
  {
    key: 'telegram',
    href: 'https://t.me/+37362167165',
    icon: 'telegram',
    labelKey: 'telegramLabel',
    rel: 'noopener noreferrer nofollow',
    target: '_blank',
    tooltip: 'Telegram',
  },
];

/* ─────────────────────────────────────────────── */
/*  Component                                      */
/* ─────────────────────────────────────────────── */
const MessengerWidget = () => {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  /* refs */
  const toggleRef   = useRef<HTMLButtonElement>(null);
  const menuRef     = useRef<HTMLDivElement>(null);
  const widgetRef   = useRef<HTMLDivElement>(null);
  const circleRefs  = useRef<(HTMLAnchorElement | null)[]>([]);

  /* attention timing */
  const attentionStoppedRef  = useRef(false);
  const attentionTimerRef    = useRef<ReturnType<typeof setTimeout>  | null>(null);
  const attentionIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /* ── GPU warm-up: force composite layers on mount ── */
  useEffect(() => {
    const nodes = [toggleRef.current, ...(circleRefs.current.filter(Boolean) as HTMLAnchorElement[])];
    nodes.forEach(el => {
      if (!el) return;
      (el as HTMLElement).style.webkitTransform = 'translateZ(0)';
      (el as HTMLElement).style.transform       = 'translateZ(0)';
    });
  }, []);

  /* ── touch-device detection (Android hover-sticky fix) ── */
  useEffect(() => {
    const onTouch = () => document.body.classList.add('is-touch');
    document.addEventListener('touchstart', onTouch, { once: true, passive: true });
    return () => document.removeEventListener('touchstart', onTouch);
  }, []);

  /* ── attention animation ── */
  const triggerAttention = useCallback(() => {
    if (attentionStoppedRef.current || isOpen) return;
    const btn = toggleRef.current;
    if (!btn) return;
    
    btn.classList.add('noma-attention');
    const onEnd = () => {
      btn.classList.remove('noma-attention');
      btn.removeEventListener('animationend', onEnd);
    };
    btn.addEventListener('animationend', onEnd);
  }, [isOpen]);

  const stopAttention = useCallback(() => {
    attentionStoppedRef.current = true;
    if (attentionTimerRef.current)    clearTimeout(attentionTimerRef.current);
    if (attentionIntervalRef.current) clearInterval(attentionIntervalRef.current);
    toggleRef.current?.classList.remove('noma-attention');
  }, []);

  useEffect(() => {
    if (isOpen) {
      stopAttention();
      return;
    }
    
    attentionTimerRef.current = setTimeout(() => {
      triggerAttention();
      attentionIntervalRef.current = setInterval(triggerAttention, 8000);
    }, 4000);

    return () => {
      if (attentionTimerRef.current)    clearTimeout(attentionTimerRef.current);
      if (attentionIntervalRef.current) clearInterval(attentionIntervalRef.current);
    };
  }, [triggerAttention, isOpen, stopAttention]);

  /* ── click outside ── */
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent | TouchEvent) => {
      if (widgetRef.current && !widgetRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('pointerdown', handler as EventListener, { passive: true });
    return () => document.removeEventListener('pointerdown', handler as EventListener);
  }, [isOpen]);

  /* ── Escape + Tab trap ── */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        toggleRef.current?.focus();
      }
      if (e.key === 'Tab' && isOpen) {
        const items = circleRefs.current.filter(Boolean) as HTMLAnchorElement[];
        if (!items.length) return;
        const first = items[0];
        const last  = items[items.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) { e.preventDefault(); last.focus(); }
        } else {
          if (document.activeElement === last)  { e.preventDefault(); first.focus(); }
        }
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen]);

  /* ── tabindex când meniul e închis ── */
  useEffect(() => {
    circleRefs.current.forEach(el => {
      if (!el) return;
      if (isOpen) {
        el.removeAttribute('tabindex');
      } else {
        el.setAttribute('tabindex', '-1');
      }
    });
  }, [isOpen]);

  /* ── toggle ── */
  const handleToggle = useCallback(() => {
    stopAttention();
    setIsOpen(prev => !prev);
  }, [stopAttention]);

  /* 2026-12-18, Vlad: eticheta e transparentă (doar rama), deci scrisul trebuie să se adapteze fundalului („cumva să fie adaptabil textul
     ca să fie lizibil”; haloul crem din jurul literelor = respins, „arată de buget”). La intrarea cu mouse-ul citesc culoarea de sub locul
     etichetei (același cititor ca navbarul, heroTone.ts): fundal închis → scris crem, fundal deschis → scris maro. O singură citire, la hover. */
  const readTipTone = useCallback((e: { currentTarget: HTMLElement }) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const under = colorUnder(new DOMRect(r.right + 12, r.top + r.height / 2 - 14, 110, 28), el);
    el.dataset.tipTone = luminance(under) < LIGHT_ABOVE ? 'dark' : 'light';
  }, []);

  /* ─────────────────── RENDER ─────────────────── */
  return (
    <div
      ref={widgetRef}
      className={`noma-contact-widget${isOpen ? ' noma-open' : ''}`}
      id="noma-contact-widget"
      role="complementary"
      aria-label={t.messenger.widgetAria}
    >
      {/* ── Toggle button ── */}
      <button
        ref={toggleRef}
        className="noma-contact-toggle"
        id="noma-contact-toggle"
        type="button"
        aria-label={t.messenger.toggleLabel}
        aria-controls="noma-contact-menu"
        aria-expanded={isOpen}
        onClick={handleToggle}
      >
        {/*
          Wrapper-ul se rotește 180° cu CSS (clasa noma-open pe widget),
          iar iconița se schimbă instant în React.
          Efectul: nourasul rotindu-se devine X — fluid, fără flickering.
        */}
        <span className="noma-toggle-icon-wrap" aria-hidden="true">
          <FaIcon name={isOpen ? 'xmark' : 'cloud'} />
        </span>

        {/* Pulse ring — montat mereu, ascuns în open state via CSS */}
        <span className="noma-pulse-ring" aria-hidden="true" />
      </button>

      {/* ── Contact menu ── */}
      <div
        ref={menuRef}
        className="noma-contact-menu"
        id="noma-contact-menu"
        role="menu"
        aria-label={t.messenger.contactAria}
        aria-hidden={!isOpen}
      >
        {CHANNELS.map((ch, i) => (
          <a
            key={ch.key}
            ref={el => { circleRefs.current[i] = el; }}
            href={ch.href}
            className={`noma-menu-circle noma-${ch.key}`}
            role="menuitem"
            aria-label={t.messenger[ch.labelKey] as string}
            rel={ch.rel}
            target={ch.target}
            tabIndex={isOpen ? 0 : -1}
            data-tooltip={ch.tooltipKey ? t.messenger[ch.tooltipKey] : ch.tooltip}
            onPointerEnter={readTipTone}
            onFocus={readTipTone}
          >
            <FaIcon name={ch.icon} />
          </a>
        ))}
      </div>

      {/* 2026-11-11, cerut: „Nr. de telefon” scris rotunjit, în cerc, în jurul norișorului. Inelul e verde de sticlă ca butonul; textul e pe un traseu circular
          (textPath) și duce la apel. Dispare lin când se deschide widgetul. */}
      <a className="noma-number-ring" href="tel:+37362167165" rel="nofollow" aria-label={`${t.messenger.phonePill}: +373 62 167 165`}>
        <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
          <defs>
            <path id="noma-ring-path" d="M14.96 60.05A36.45 36.45 0 1 1 85.04 60.05" />
          </defs>
          <text className="noma-number-ring__text">
            <textPath href="#noma-ring-path" startOffset="50%" textAnchor="middle">{t.messenger.phonePill.toUpperCase()}</textPath>
          </text>
        </svg>
      </a>
    </div>
  );
};

export default MessengerWidget;