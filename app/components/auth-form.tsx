"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Arrow, FootballMark, Logo } from "./brand";
import { Button, Input } from "./ui";

export default function AuthForm({ mode }: { mode: "login" | "setup" }) {
  const router = useRouter();
  const setup = mode === "setup";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? (setup ? "Account setup failed. Please try again." : "Sign in failed. Please try again."));
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("We couldn't connect. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell">
      <aside className="auth-brand-panel">
        <Logo /><FootballMark />
        <h2>THE WORK<br />BEHIND<br />THE <em>UPDATES.</em></h2>
        <p>VAMOS TEAM / PUBLISHING WORKSPACE</p>
      </aside>
      <main className="auth-form-panel">
        <div>
          <p className="eyebrow accent">VAMOS TEAM ACCESS</p>
          <h1>{setup ? "BUILD YOUR HOME TEAM." : "WELCOME BACK."}</h1>
          <p>{setup ? "Create the first administrator account. This one-time setup gives you access to the publishing workspace." : "Good things are in the works. Sign in to share new programs and the latest from Vamos."}</p>
          <form onSubmit={handleSubmit} className="auth-form">
            <div><label className="field-label" htmlFor="email">Email address</label><Input id="email" name="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></div>
            <div><label className="field-label" htmlFor="password">{setup ? "Password (at least 8 characters)" : "Password"}</label><Input id="password" name="password" type="password" autoComplete={setup ? "new-password" : "current-password"} required minLength={setup ? 8 : undefined} value={password} onChange={e => setPassword(e.target.value)} /></div>
            {error && <p role="alert" className="form-error">{error}</p>}
            <Button type="submit" disabled={loading}>{loading ? (setup ? "Creating account..." : "Signing in...") : (setup ? "Create team account" : "Sign in to workspace")}<Arrow /></Button>
          </form>
          <div className="auth-bottom">{setup ? <>Already set up? <Link href="/admin/login">Sign in</Link></> : <>First time here? <Link href="/admin/setup">Set up your team account</Link></>}</div>
          <div className="auth-bottom"><Link href="/">Back to the website</Link></div>
        </div>
      </main>
    </div>
  );
}
