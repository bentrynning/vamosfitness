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
      <a className="fixed left-2.5 top-2.5 z-100 translate-y-[-200%] bg-accent p-3 text-background focus:translate-y-0" href="#main-content">{common.skipToContent}</a>
      <main id="main-content">{children}</main>
      <Footer />
    </>
  );
}
