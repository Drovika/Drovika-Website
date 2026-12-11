'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { splitPath } from './LangSwitch';
import { site } from '@/config/site';

// "Install the app" strip above the header — Android phones only (the apps are on Google Play).
// Driver pages (/drivers/) promote the Partner app; every other page promotes the customer app.
// ✕ hides it for 7 days (customer and partner strips are closed separately).
const HIDE_DAYS = 7;
const TEXT = {
  customer: {
    en: { title: 'Install Drovika', sub: 'Book tempo & truck in Mumbai', free: 'Free on Google Play', btn: 'Install' },
    hi: { title: 'Drovika ऐप इंस्टॉल करें', sub: 'मुंबई में टेम्पो और ट्रक बुक करें', free: 'Google Play पर फ्री', btn: 'इंस्टॉल' },
    mr: { title: 'Drovika ॲप इंस्टॉल करा', sub: 'मुंबईत टेम्पो आणि ट्रक बुक करा', free: 'Google Play वर मोफत', btn: 'इंस्टॉल' },
  },
  partner: {
    en: { title: 'Drovika Partner', sub: 'Drive and earn in Mumbai', free: 'Free on Google Play', btn: 'Install' },
    hi: { title: 'Drovika Partner', sub: 'गाड़ी चलाएँ, कमाई करें', free: 'Google Play पर फ्री', btn: 'इंस्टॉल' },
    mr: { title: 'Drovika Partner', sub: 'गाडी चालवा, कमाई करा', free: 'Google Play वर मोफत', btn: 'इंस्टॉल' },
  },
};
const CLOSE = { en: 'Close', hi: 'बंद करें', mr: 'बंद करा' };

const keyFor = (kind) => `drovika_appbar_closed_${kind}`;

function closedRecently(kind) {
  try {
    const t = Number(localStorage.getItem(keyFor(kind)) || 0);
    return t > 0 && Date.now() - t < HIDE_DAYS * 86400000;
  } catch { return false; }
}

export default function AppBanner() {
  const path = usePathname();
  const { lang, rest } = splitPath(path);
  const kind = rest.startsWith('/drivers') ? 'partner' : 'customer';
  const [show, setShow] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    const android = /Android/i.test(navigator.userAgent);
    const inApp = html.classList.contains('in-app');
    setShow(android && !inApp && !closedRecently(kind));
  }, [kind]);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('has-appbar', show);
    return () => html.classList.remove('has-appbar');
  }, [show]);

  if (!show) return null;
  const t = TEXT[kind][lang] || TEXT[kind].en;
  const href = kind === 'partner' ? site.partnerApp : site.customerApp;

  const close = () => {
    try { localStorage.setItem(keyFor(kind), String(Date.now())); } catch {}
    setShow(false);
  };

  return (
    <div className="appbar" role="region" aria-label={t.title}>
      <button type="button" className="appbar__x" onClick={close} aria-label={CLOSE[lang] || CLOSE.en}>
        <X size={20} />
      </button>
      <img
        className="appbar__icon"
        src={kind === 'partner' ? '/app-icons/drovika-partner.png' : '/app-icons/drovika-customer.png'}
        alt=""
        width="48"
        height="48"
      />
      <div className="appbar__text">
        <b>{t.title}</b>
        <small>{t.sub}</small>
        <i><span aria-hidden="true">★</span> {t.free}</i>
      </div>
      <a className="appbar__btn" href={href} target="_blank" rel="noopener">{t.btn}</a>
    </div>
  );
}
