import { appStoreUrl, googlePlayUrl } from "@/lib/brand";
import { FootballMark } from "./brand";

export function StoreLinks() {
  return (
    <div className="store-links">
      <a href={appStoreUrl} className="store-link" aria-label="Download Vamos on the App Store">
        <svg viewBox="0 0 24 28" aria-hidden="true"><path fill="currentColor" d="M17 0c.3 2-1.6 4.7-4.1 4.9C12.5 2.6 14.8.2 17 0ZM21 20c-.6 1.5-2.8 5-4.5 5-1.2 0-1.6-.8-3.5-.8s-2.4.8-3.6.8C7.2 25 3 19.3 3 14c0-4.3 2.7-6.7 5.3-6.7 1.6 0 2.8.9 3.8.9 1 0 2.6-1 4.4-1 1.7 0 3.3.8 4.3 2.1-3.8 2.2-3.3 7.7.2 9.2Z"/></svg>
        <span><small>Download on the</small>App Store</span>
      </a>
      <a href={googlePlayUrl} className="store-link" aria-label="Get Vamos on Google Play">
        <svg viewBox="0 0 24 28" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M3 2v24l19-12L3 2Z"/><path d="m3 2 13 16M3 26 16 10"/></svg>
        <span><small>GET IT ON</small>Google Play</span>
      </a>
    </div>
  );
}

export default function Download() {
  return (
    <section id="download" className="download-section">
      <div className="wrap download-inner">
        <div><p className="eyebrow">YOUR NEXT LEVEL STARTS HERE</p><h2>LESS TALK.<br />MORE <em>VAMOS.</em></h2><p>Your ambition. Your training. Your game.<br />Take the next step with Vamos Football Fitness.</p><StoreLinks /><small className="download-note">Free to download. In-app purchases available.</small></div>
        <FootballMark className="download-mark" />
      </div>
    </section>
  );
}
