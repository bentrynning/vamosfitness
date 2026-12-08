"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Arrow, FootballMark, Logo } from "./brand";
import { Button, Input } from "./ui";
import LanguageSwitcher from "./language-switcher";
import { useLocale, useMessages } from "./locale-provider";
import { translateApiError } from "@/lib/i18n";

type AuthError = { type: "api"; message: string } | { type: "setupFailed" | "loginFailed" | "connectionError" };

export default function AuthForm({ mode }: { mode: "login" | "setup" }) {
  const router = useRouter();
  const setup = mode === "setup";
  const locale = useLocale();
  const { auth: text, common } = useMessages();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<AuthError | null>(null);
  const [loading, setLoading] = useState(false);
  const errorMessage = error ? error.type === "api" ? translateApiError(error.message, locale) : text[error.type] : "";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const data: unknown = res.headers.get("content-type")?.includes("application/json") ? await res.json() : null;
        if (typeof data === "object" && data !== null && "error" in data && typeof data.error === "string") {
          setError({ type: "api", message: data.error });
        } else {
          setError({ type: setup ? "setupFailed" : "loginFailed" });
        }
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError({ type: "connectionError" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell">
      <aside className="auth-brand-panel">
        <Logo homeLabel={common.home} /><FootballMark />
        <h2>{text.brandFirst}<br />{text.brandSecond}<br />{text.brandThird && <>{text.brandThird} </>}<em>{text.brandAccent}</em></h2>
        <p>{text.workspace}</p>
      </aside>
      <main className="auth-form-panel">
        <div>
          <LanguageSwitcher />
          <p className="eyebrow accent">{text.access}</p>
          <h1>{setup ? text.setupHeading : text.loginHeading}</h1>
          <p>{setup ? text.setupCopy : text.loginCopy}</p>
          <form onSubmit={handleSubmit} className="auth-form">
            <div><label className="field-label" htmlFor="email">{text.email}</label><Input id="email" name="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></div>
            <div><label className="field-label" htmlFor="password">{setup ? text.setupPassword : text.password}</label><Input id="password" name="password" type="password" autoComplete={setup ? "new-password" : "current-password"} required minLength={setup ? 8 : undefined} value={password} onChange={e => setPassword(e.target.value)} /></div>
            {error && <p role="alert" className="form-error">{errorMessage}</p>}
            <Button type="submit" disabled={loading}>{loading ? (setup ? text.creating : text.signingIn) : (setup ? text.createAccount : text.signIn)}<Arrow /></Button>
          </form>
          <div className="auth-bottom">{setup ? <>{text.alreadySetup} <Link href="/admin/login">{text.signInLink}</Link></> : <>{text.firstTime} <Link href="/admin/setup">{text.setupLink}</Link></>}</div>
          <div className="auth-bottom"><Link href="/">{text.back}</Link></div>
        </div>
      </main>
    </div>
  );
}
