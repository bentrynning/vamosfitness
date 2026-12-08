"use client";

import { usePathname } from "next/navigation";
import Nav from "./nav";
import Footer from "./footer";
import { useMessages } from "./locale-provider";

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const { common } = useMessages();

  if (isAdmin) return <>{children}</>;
  return (
    <>
      <Nav />
      <a className="skip-link" href="#main-content">{common.skipToContent}</a>
      <main id="main-content">{children}</main>
      <Footer />
    </>
  );
}
