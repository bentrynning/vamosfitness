"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { contentTypes, type ContentType, type FieldDef } from "@/lib/content-types";
import type { ContentItem } from "@/db/schema";
import { Arrow, FootballMark, Logo } from "@/app/components/brand";
import { Button, ButtonLink, Input, Textarea } from "@/app/components/ui";

function slugify(str: string) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function emptyForm(contentType: ContentType): Record<string, unknown> {
  return Object.fromEntries(contentType.fields.map(f => [f.name, f.type === "boolean" ? false : ""]));
}

function FieldInput({ field, value, onChange }: { field: FieldDef; value: unknown; onChange: (value: unknown) => void }) {
  const id = `field-${field.name}`;
  if (field.type === "boolean") {
    return <><label className="checkbox-label" htmlFor={id}><input id={id} type="checkbox" checked={Boolean(value)} onChange={e => onChange(e.target.checked)} />{field.label}</label><p className="publish-hint">Leave unchecked to keep this as a private draft.</p></>;
  }
  if (field.type === "textarea") {
    return <Textarea id={id} name={field.name} required={field.required} rows={9} value={String(value ?? "")} onChange={e => onChange(e.target.value)} />;
  }
  return <Input id={id} name={field.name} type={field.type === "number" ? "number" : "text"} required={field.required} value={String(value ?? "")} onChange={e => onChange(field.type === "number" ? (e.target.value === "" ? "" : e.target.valueAsNumber) : e.target.value)} />;
}

export default function CollectionClient({ contentType, items }: { contentType: ContentType; items: ContentItem[] }) {
  const router = useRouter();
  const editorRef = useRef<HTMLFormElement>(null);
  const [form, setForm] = useState<Record<string, unknown>>(emptyForm(contentType));
  const [editing, setEditing] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deleting, setDeleting] = useState<number | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const isPosts = contentType.name === "posts";
  const published = items.filter(item => item.published).length;
  const titleField = contentType.fields.find(f => f.name === "title") ?? contentType.fields[0];
  const slugField = contentType.fields.find(f => f.type === "slug");
  const publishedField = contentType.fields.find(f => f.name === "published");
  const bodyField = contentType.fields.find(f => f.type === "textarea");
  const previewTitle = String(form[titleField.name] ?? "").trim();
  const previewBody = bodyField ? String(form[bodyField.name] ?? "").trim() : "";
  const labelWords = contentType.label.split(" ");
  const headingAccent = labelWords.pop();
  const headingLead = labelWords.join(" ");

  function openEditor(item?: ContentItem) {
    setEditing(item?.id ?? null);
    setForm(item ? { ...item.data } : emptyForm(contentType));
    setError("");
    setNotice("");
    setShowForm(true);
    requestAnimationFrame(() => {
      editorRef.current?.scrollIntoView({ block: "start" });
      editorRef.current?.querySelector("input")?.focus({ preventScroll: true });
    });
  }

  function handleFieldChange(field: FieldDef, value: unknown) {
    setForm(prev => {
      const next = { ...prev, [field.name]: value };
      if (editing === null && field.type !== "slug") {
        const slugField = contentType.fields.find(f => f.type === "slug" && f.slugFrom === field.name);
        if (slugField) next[slugField.name] = slugify(String(value ?? ""));
      }
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch(editing === null ? `/api/collections/${contentType.name}` : `/api/collections/${contentType.name}/${editing}`, {
        method: editing === null ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "We couldn't save this update. Please try again.");
        return;
      }
      setNotice(form.published ? "Saved and published." : "Draft saved. Only your team can see it.");
      setForm(emptyForm(contentType));
      setEditing(null);
      setShowForm(false);
      router.refresh();
    } catch {
      setError("We couldn't save your changes. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(item: ContentItem) {
    if (!confirm(`Permanently delete "${String(item.data[titleField.name])}"? This cannot be undone.`)) return;
    setDeleting(item.id);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/collections/${contentType.name}/${item.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "We couldn't delete this item. Please try again.");
        return;
      }
      if (editing === item.id) {
        setShowForm(false);
        setEditing(null);
        setForm(emptyForm(contentType));
      }
      setNotice("Deleted successfully.");
      router.refresh();
    } catch {
      setError("We couldn't delete this item. Check your connection and try again.");
    } finally {
      setDeleting(null);
    }
  }

  async function handleLogout() {
    setSigningOut(true);
    setError("");
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) {
        setError("We couldn't sign you out. Please try again.");
        return;
      }
      router.push("/admin/login");
      router.refresh();
    } catch {
      setError("We couldn't sign you out. Check your connection and try again.");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Logo /><p className="eyebrow">PUBLISHING WORKSPACE</p>
        {contentTypes.map(ct => <Link key={ct.name} href={`/admin/collections/${ct.name}`} aria-current={ct.name === contentType.name ? "page" : undefined}>{ct.label}</Link>)}
        <FootballMark className="sidebar-mark" />
        <div className="sidebar-bottom"><Link href="/">View website <Arrow diagonal /></Link><Button variant="text" onClick={handleLogout} disabled={signingOut}>{signingOut ? "Signing out..." : "Sign out"}</Button></div>
      </aside>
      <main className="admin-main">
        <div className="admin-topbar"><span>VAMOS / TEAM SPACE</span><span>LET&apos;S KEEP MOVING</span></div>
        <div className="admin-heading"><div><p className="eyebrow accent">{isPosts ? "Straight from Vamos" : "Behind the scenes"}</p><h1>{headingLead} <em>{headingAccent}.</em></h1><p>{isPosts ? "New programs. Fresh motivation. Keep your players in the loop." : "Keep supporting training content organised for your team."}</p></div><Button onClick={() => openEditor()} disabled={loading}>+ New {contentType.singularLabel.toLowerCase()}</Button></div>
        <dl className="admin-summary"><div><dt>Total</dt><dd>{items.length}</dd></div><div><dt>Live</dt><dd className="accent">{published}</dd></div><div><dt>Drafts</dt><dd>{items.length - published}</dd></div></dl>
        {notice && <p className="form-success mb-5" role="status">{notice}</p>}
        {error && <p className="form-error mb-5" role="alert">{error}</p>}
        {showForm && (
          <div className="editor-grid">
            <form ref={editorRef} onSubmit={handleSubmit} className="editor">
              <h2>{editing === null ? <>A fresh <em>{contentType.singularLabel.toLowerCase()}.</em></> : <>Edit <em>{contentType.singularLabel.toLowerCase()}.</em></>}</h2>
              {contentType.fields.map(field => <div key={field.name}>{field.type !== "boolean" && <label htmlFor={`field-${field.name}`} className="field-label">{field.label}{field.required ? " *" : ""}</label>}<FieldInput field={field} value={form[field.name]} onChange={value => handleFieldChange(field, value)} /></div>)}
              {isPosts && <p className="muted text-xs">Published updates appear on the home page and Latest updates. Drafts stay private.</p>}
              <div className="editor-actions"><Button type="submit" disabled={loading}>{loading ? "Saving..." : editing !== null ? "Save changes" : form.published ? `Publish ${contentType.singularLabel.toLowerCase()}` : "Save draft"}<Arrow /></Button><Button type="button" variant="outline" disabled={loading} onClick={() => { setShowForm(false); setEditing(null); setForm(emptyForm(contentType)); setError(""); }}>Cancel</Button></div>
            </form>
            <aside className="editor-preview" aria-label="Preview">
              <div className="preview-head"><span className="eyebrow">Live preview</span><span className={`post-status ${form.published ? "published" : ""}`}>{form.published ? "Goes live" : "Private draft"}</span></div>
              <FootballMark className="preview-mark" />
              <p className="eyebrow accent">{isPosts ? "Latest from Vamos" : contentType.singularLabel}</p>
              <h3>{previewTitle || <span className="muted">Your headline lands here.</span>}</h3>
              {previewBody ? <p className="preview-body">{previewBody}</p> : <p className="preview-body muted">Tell players what&apos;s new, who it&apos;s for and how to find it in the app.</p>}
              {isPosts && slugField && <p className="preview-url">vamos.app/news/{String(form[slugField.name] ?? "") || "your-update"}</p>}
            </aside>
          </div>
        )}
        {items.length === 0 && !showForm && <div className="admin-empty"><FootballMark /><h2>{isPosts ? "Your next update starts here." : "A clean training ground."}</h2><p>{isPosts ? "Tell your players about a new program or what's happening in the app. Save a draft, or publish when you're ready." : "Create your first training note to get started. These notes are managed here, not displayed on the public website."}</p><Button variant="outline" onClick={() => openEditor()}>Create your first {contentType.singularLabel.toLowerCase()} <Arrow /></Button></div>}
        <div>{items.map(item => (
          <div key={item.id} className="post-row">
            <div className="post-info"><div className="post-title"><h2>{String(item.data[titleField.name] ?? "Untitled")}</h2>{publishedField && <span className={`post-status ${item.published ? "published" : ""}`}>{item.published ? "Published" : "Draft"}</span>}</div><p>{slugField && `${isPosts ? "/news/" : ""}${item.slug ?? ""} · `}Updated {new Date(item.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}</p></div>
            <div className="post-actions">{isPosts && item.published && <ButtonLink variant="text" href={`/news/${item.slug}`}>View <Arrow diagonal /></ButtonLink>}<Button variant="outline" disabled={loading || deleting !== null} onClick={() => openEditor(item)}>Edit</Button><Button variant="danger" disabled={loading || deleting !== null} onClick={() => handleDelete(item)}>{deleting === item.id ? "Deleting..." : "Delete"}</Button></div>
          </div>
        ))}</div>
      </main>
    </div>
  );
}
