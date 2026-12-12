"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import type { InstagramMedia as Media } from "@/lib/instagram";
import { FormMessage } from "./ui";

export default function InstagramMedia({ type, url, thumbnail, label, error, className }: Pick<Media, "type" | "url"> & {
  thumbnail?: string | null;
  label: string;
  error: string;
  className?: string;
}) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const mediaClass = cn("block w-full bg-surface object-contain", className);
  if (failedUrl === url) return <FormMessage tone="error" className="p-5">{error}</FormMessage>;
  if (type === "VIDEO") {
    return <video src={url} poster={thumbnail ?? undefined} controls playsInline preload="none" className={mediaClass} aria-label={label} onError={() => setFailedUrl(url)} />;
  }
  // Keep the original URL and intrinsic dimensions; no image proxy or crop.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={label} loading="lazy" decoding="async" className={mediaClass} onError={() => setFailedUrl(url)} />;
}
