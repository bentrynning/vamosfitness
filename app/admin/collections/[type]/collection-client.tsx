"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { contentTypes, slugify, type ContentType, type FieldDef } from "@/lib/content-types";
import type { ContentItem } from "@/db/schema";
import { formatDate, interpolate, translateApiError, type Locale } from "@/lib/i18n";
import { getPostField } from "@/lib/post-localization";
import { Arrow, FootballMark, Logo } from "@/app/components/brand";
import LanguageSwitcher from "@/app/components/language-switcher";
import { useLocale, useMessages } from "@/app/components/locale-provider";
import { Button, ButtonLink, Input, Textarea } from "@/app/components/ui";

type AdminError =
  | { type: "api"; message: string }
  | { type: "saveFailed" | "saveConnectionError" | "deleteFailed" | "deleteConnectionError" | "signOutFailed" | "signOutConnectionError" };
type Notice = "savedPublished" | "savedDraft" | "deleted";

function emptyForm(contentType: ContentType): Record<string, unknown> {
  return Object.fromEntries(contentType.fields.map(f => [f.name, f.type === "boolean" ? false : ""]));
}

function FieldInput({ field, value, onChange, locale, draftHint }: { field: FieldDef; value: unknown; onChange: (value: unknown) => void; locale: Locale; draftHint: string }) {
  const id = `field-${field.name}`;
  if (field.type === "boolean") {
    return <><label className="checkbox-label" htmlFor={id}><input id={id} type="checkbox" checked={Boolean(value)} onChange={e => onChange(e.target.checked)} />{locale === "sv" ? field.labelSv : field.label}</label><p className="publish-hint">{draftHint}</p></>;
  }
  if (field.type === "textarea") {
    return <Textarea id={id} name={field.name} lang={field.language} required={field.required} rows={9} value={String(value ?? "")} onChange={e => onChange(e.target.value)} />;
  }
  return <Input id={id} name={field.name} lang={field.language} type={field.type === "number" ? "number" : "text"} required={field.required} value={String(value ?? "")} onChange={e => onChange(field.type === "number" ? (e.target.value === "" ? "" : e.target.valueAsNumber) : e.target.value)} />;
}

export default function CollectionClient({ contentType, items }: { contentType: ContentType; items: ContentItem[] }) {
  const router = useRouter();
  const locale = useLocale();
  const { admin: text, common } = useMessages();
  const editorRef = useRef<HTMLFormElement>(null);
  const [form, setForm] = useState<Record<string, unknown>>(emptyForm(contentType));
  const [editing, setEditing] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AdminError | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const isPosts = contentType.name === "posts";
  const published = items.filter(item => item.published).length;
  const titleField = contentType.fields.find(f => f.name === "title") ?? contentType.fields[0];
  const slugField = contentType.fields.find(f => f.type === "slug");
  const publishedField = contentType.fields.find(f => f.name === "published");
  const bodyField = contentType.fields.find(f => f.type === "textarea");
  const previewTitle = isPosts ? getPostField(form, "title", locale) : { text: String(form[titleField.name] ?? ""), language: undefined };
  const previewBody = isPosts ? getPostField(form, "content", locale) : { text: bodyField ? String(form[bodyField.name] ?? "") : "", language: undefined };
  const singular = (locale === "sv" ? contentType.singularLabelSv : contentType.singularLabel).toLocaleLowerCase(locale);
  const errorField = error?.type === "api" ? contentType.fields.find(field => `${field.label} is required` === error.message) : undefined;
  const errorMessage = error?.type === "api"
    ? errorField
      ? interpolate(text.fieldRequired, { field: locale === "sv" ? errorField.labelSv : errorField.label })
      : translateApiError(error.message, locale)
    : error ? text[error.type] : "";

  function openEditor(item?: ContentItem) {
    const previouslyFocused = document.activeElement;
    setEditing(item?.id ?? null);
    setForm(item ? {
      ...emptyForm(contentType),
      ...item.data,
      ...(slugField ? { [slugField.name]: item.slug ?? "" } : {}),
      ...(publishedField ? { [publishedField.name]: item.published } : {}),
    } : emptyForm(contentType));
    setError(null);
    setNotice(null);
    setShowForm(true);
    requestAnimationFrame(() => {
      if (document.activeElement !== previouslyFocused) return;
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
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(editing === null ? `/api/collections/${contentType.name}` : `/api/collections/${contentType.name}/${editing}`, {
        method: editing === null ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data: unknown = res.headers.get("content-type")?.includes("application/json") ? await res.json() : null;
        if (typeof data === "object" && data !== null && "error" in data && typeof data.error === "string") {
          setError({ type: "api", message: data.error });
        } else {
          setError({ type: "saveFailed" });
        }
        return;
      }
      setNotice(form.published ? "savedPublished" : "savedDraft");
      setForm(emptyForm(contentType));
      setEditing(null);
      setShowForm(false);
      router.refresh();
    } catch {
      setError({ type: "saveConnectionError" });
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(item: ContentItem) {
    const title = isPosts ? getPostField(item.data, "title", locale).text : String(item.data[titleField.name] ?? "");
    if (!confirm(interpolate(text.confirmDelete, { title }))) return;
    setDeleting(item.id);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/collections/${contentType.name}/${item.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data: unknown = res.headers.get("content-type")?.includes("application/json") ? await res.json() : null;
        if (typeof data === "object" && data !== null && "error" in data && typeof data.error === "string") {
          setError({ type: "api", message: data.error });
        } else {
          setError({ type: "deleteFailed" });
        }
        return;
      }
      if (editing === item.id) {
        setShowForm(false);
        setEditing(null);
        setForm(emptyForm(contentType));
      }
      setNotice("deleted");
      router.refresh();
    } catch {
      setError({ type: "deleteConnectionError" });
    } finally {
      setDeleting(null);
    }
  }

  async function handleLogout() {
    setSigningOut(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) {
        setError({ type: "signOutFailed" });
        return;
      }
      router.push("/admin/login");
      router.refresh();
    } catch {
      setError({ type: "signOutConnectionError" });
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Logo homeLabel={common.home} /><p className="eyebrow">{text.workspace}</p>
        {contentTypes.map(ct => <Link key={ct.name} href={`/admin/collections/${ct.name}`} aria-current={ct.name === contentType.name ? "page" : undefined}>{locale === "sv" ? ct.labelSv : ct.label}</Link>)}
        <FootballMark className="sidebar-mark" />
        <div className="sidebar-bottom">
          <Link href="/">{text.viewWebsite} <Arrow diagonal /></Link>
          <Button variant="text" onClick={handleLogout} disabled={signingOut}>{signingOut ? text.signingOut : text.signOut}</Button>
          <LanguageSwitcher />
        </div>
      </aside>
      <main className="admin-main">
        <div className="admin-topbar"><span>{text.teamSpace}</span><span>{text.keepMoving}</span></div>
        <div className="admin-heading">
          <div>
            <p className="eyebrow accent">{isPosts ? text.postsEyebrow : text.notesEyebrow}</p>
            <h1>{isPosts ? text.postsHeading : text.notesHeading} <em>{isPosts ? text.postsAccent : text.notesAccent}.</em></h1>
            <p>{isPosts ? text.postsIntro : text.notesIntro}</p>
          </div>
          <Button onClick={() => openEditor()} disabled={loading}>+ {interpolate(text.newItem, { item: singular })}</Button>
        </div>
        <dl className="admin-summary"><div><dt>{text.total}</dt><dd>{items.length}</dd></div><div><dt>{text.live}</dt><dd className="accent">{published}</dd></div><div><dt>{text.drafts}</dt><dd>{items.length - published}</dd></div></dl>
        {notice && <p className="form-success mb-5" role="status">{text[notice]}</p>}
        {error && <p className="form-error mb-5" role="alert">{errorMessage}</p>}
        {showForm && (
          <div className="editor-grid">
            <form ref={editorRef} onSubmit={handleSubmit} className="editor">
              <h2>{editing === null ? text.fresh : text.editHeading} <em>{singular}.</em></h2>
              {isPosts && <p className="muted text-xs">{text.translationHint}</p>}
              {contentType.fields.map(field => (
                <div key={field.name}>
                  {field.type !== "boolean" && <label htmlFor={`field-${field.name}`} className="field-label">{locale === "sv" ? field.labelSv : field.label}{field.required ? " *" : ""}</label>}
                  <FieldInput field={field} locale={locale} draftHint={text.draftHint} value={form[field.name]} onChange={value => handleFieldChange(field, value)} />
                </div>
              ))}
              {isPosts && <p className="muted text-xs">{text.visibilityHint}</p>}
              <div className="editor-actions">
                <Button type="submit" disabled={loading}>{loading ? text.saving : editing !== null ? text.saveChanges : form.published ? interpolate(text.publishItem, { item: singular }) : text.saveDraft}<Arrow /></Button>
                <Button type="button" variant="outline" disabled={loading} onClick={() => { setShowForm(false); setEditing(null); setForm(emptyForm(contentType)); setError(null); }}>{text.cancel}</Button>
              </div>
            </form>
            <aside className="editor-preview" aria-label={text.preview}>
              <div className="preview-head"><span className="eyebrow">{text.livePreview}</span><span className={`post-status ${form.published ? "published" : ""}`}>{form.published ? text.goesLive : text.privateDraft}</span></div>
              <FootballMark className="preview-mark" />
              <p className="eyebrow accent">{isPosts ? text.latestFrom : locale === "sv" ? contentType.singularLabelSv : contentType.singularLabel}</p>
              {previewTitle.text.trim() ? <h3 lang={previewTitle.language}>{previewTitle.text}</h3> : <h3><span className="muted">{text.previewTitle}</span></h3>}
              {previewBody.text.trim() ? <p className="preview-body" lang={previewBody.language}>{previewBody.text}</p> : <p className="preview-body muted">{text.previewBody}</p>}
              {isPosts && slugField && <p className="preview-url">/news/{String(form[slugField.name] ?? "") || text.previewSlug}</p>}
            </aside>
          </div>
        )}
        {items.length === 0 && !showForm && <div className="admin-empty"><FootballMark /><h2>{isPosts ? text.emptyPostsHeading : text.emptyNotesHeading}</h2><p>{isPosts ? text.emptyPostsCopy : text.emptyNotesCopy}</p><Button variant="outline" onClick={() => openEditor()}>{interpolate(text.createFirst, { item: singular })} <Arrow /></Button></div>}
        <div>{items.map(item => {
          const itemTitle = isPosts ? getPostField(item.data, "title", locale) : { text: String(item.data[titleField.name] ?? ""), language: undefined };
          return (
            <div key={item.id} className="post-row">
              <div className="post-info">
                <div className="post-title"><h2 lang={itemTitle.text ? itemTitle.language : undefined}>{itemTitle.text || text.untitled}</h2>{publishedField && <span className={`post-status ${item.published ? "published" : ""}`}>{item.published ? text.published : text.draft}</span>}</div>
                <p>{slugField && `${isPosts ? "/news/" : ""}${item.slug ?? ""} · `}{text.updated} {formatDate(new Date(item.updatedAt), locale)}</p>
              </div>
              <div className="post-actions">{isPosts && item.published && <ButtonLink variant="text" href={`/news/${item.slug}`}>{text.view} <Arrow diagonal /></ButtonLink>}<Button variant="outline" disabled={loading || deleting !== null} onClick={() => openEditor(item)}>{text.edit}</Button><Button variant="danger" disabled={loading || deleting !== null} onClick={() => handleDelete(item)}>{deleting === item.id ? text.deleting : text.delete}</Button></div>
            </div>
          );
        })}</div>
      </main>
    </div>
  );
}
