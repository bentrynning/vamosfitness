import Link from "next/link";
import { instagramUrl } from "@/lib/brand";
import { Arrow, Logo } from "./brand";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-top">
        <div><Logo /><p>By players. For players.<br />For the love of the game.</p></div>
        <div className="footer-links"><Link href="/services">The app</Link><Link href="/projects">Training</Link><Link href="/news">Latest updates</Link><Link href="/about">Our story</Link></div>
        <a href={instagramUrl} className="social-link">Follow the journey <Arrow diagonal /><span>@vamos_football_fitness</span></a>
      </div>
      <div className="wrap footer-bottom"><span>© {new Date().getFullYear()} Vamos Football Fitness</span><span>Made for the beautiful game.</span><Link href="/admin">Team sign in <Arrow diagonal /></Link></div>
    </footer>
  );
}
