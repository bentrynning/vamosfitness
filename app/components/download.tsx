import { appStoreUrl, googlePlayUrl } from "@/lib/brand";
import { getMessages, type Locale } from "@/lib/i18n";
import { FootballMark } from "./brand";

export function StoreLinks({ locale }: { locale: Locale }) {
  const { download: text } = getMessages(locale);
  return (
    <div className="store-links">
      <a href={appStoreUrl} className="store-link" aria-label={text.appStoreLabel}>
        <svg viewBox="0 0 24 28" aria-hidden="true"><path fill="currentColor" d="M17 0c.3 2-1.6 4.7-4.1 4.9C12.5 2.6 14.8.2 17 0ZM21 20c-.6 1.5-2.8 5-4.5 5-1.2 0-1.6-.8-3.5-.8s-2.4.8-3.6.8C7.2 25 3 19.3 3 14c0-4.3 2.7-6.7 5.3-6.7 1.6 0 2.8.9 3.8.9 1 0 2.6-1 4.4-1 1.7 0 3.3.8 4.3 2.1-3.8 2.2-3.3 7.7.2 9.2Z"/></svg>
        <span><small>{text.appStorePrefix}</small>App Store</span>
      </a>
      <a href={googlePlayUrl} className="store-link" aria-label={text.googlePlayLabel}>
        <svg viewBox="0 0 24 28" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M3 2v24l19-12L3 2Z"/><path d="m3 2 13 16M3 26 16 10"/></svg>
        <span><small>{text.googlePlayPrefix}</small>Google Play</span>
      </a>
    </div>
  );
}

export default function Download({ locale }: { locale: Locale }) {
  const { download: text } = getMessages(locale);
  return (
    <section id="download" className="download-section">
      <div className="wrap download-inner">
        <div><p className="eyebrow">{text.eyebrow}</p><h2>{text.heading}<br />{text.headingLead} <em>{text.headingAccent}</em></h2><p>{text.copyFirst}<br />{text.copySecond}</p><StoreLinks locale={locale} /><small className="download-note">{text.note}</small></div>
        <FootballMark className="download-mark" />
      </div>
    </section>
  );
}
