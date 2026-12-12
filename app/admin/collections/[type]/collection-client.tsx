"use client";

import { useRef, useState, type ComponentProps } from "react";
import { useRouter } from "next/navigation";
import { slugify, type ContentType, type FieldDef } from "@/lib/content-types";
import type { ContentItem } from "@/db/schema";
import { formatDate, interpolate, translateApiError, type Locale } from "@/lib/i18n";
import { getPostField } from "@/lib/post-localization";
import { getTextFormat } from "@/lib/rich-text";
import { Arrow, FootballMark } from "@/app/components/brand";
import { useLocale, useMessages } from "@/app/components/locale-provider";
import RichContent from "@/app/components/rich-content";
import RichTextEditor from "@/app/components/rich-text-editor";
import { Button, ButtonGroup, ButtonLink, Checkbox, Eyebrow, FieldLabel, FormMessage, Hint, Input } from "@/app/components/ui";
import { invalidArticleInstagramUrl, isValidArticleInstagramUrl } from "@/lib/instagram";
import { AdminHeader, AdminShell, EditorPanel, PanelTitle, StatusBadge, SummaryStat } from "../../admin-ui";

type AdminError =
  | { type: "api"; message: string }
  | { type: "saveFailed" | "saveConnectionError" | "deleteFailed" | "deleteConnectionError" };
type Notice = "savedPublished" | "savedDraft" | "deleted";

function emptyForm(contentType: ContentType): Record<string, unknown> {
  return Object.fromEntries(contentType.fields.map(f => [f.name, f.type === "boolean" ? false : ""]));
}

function FieldInput({ field, value, format, onChange, locale, draftHint, disabled, instagramMediaHint }: { field: FieldDef; value: unknown; format: ReturnType<typeof getTextFormat>; onChange: (value: unknown, richText?: boolean) => void; locale: Locale; draftHint: string; disabled: boolean; instagramMediaHint: string }) {
  const id = `field-${field.name}`;
  if (field.type === "boolean") {
    return <><Checkbox id={id} checked={Boolean(value)} onChange={e => onChange(e.target.checked)}>{locale === "sv" ? field.labelSv : field.label}</Checkbox><p className="ml-7 mt-2.5 text-[11px] text-muted">{draftHint}</p></>;
  }
  if (field.type === "textarea") {
    return <RichTextEditor id={id} labelId={`${id}-label`} language={field.language} required={field.required} value={String(value ?? "")} format={format} disabled={disabled} onChange={value => onChange(value, true)} />;
  }
  if (field.name === "instagramMediaUrl") {
    return <>
      <Input id={id} name={field.name} type="url" aria-describedby={`${id}-help`} value={String(value ?? "")} disabled={disabled} onChange={event => onChange(event.target.value)} />
      <Hint id={`${id}-help`} className="mt-2">{instagramMediaHint}</Hint>
    </>;
  }
  return <Input id={id} name={field.name} lang={field.language} type={field.type === "number" ? "number" : "text"} required={field.required} value={String(value ?? "")} onChange={e => onChange(field.type === "number" ? (e.target.value === "" ? "" : e.target.valueAsNumber) : e.target.value)} />;
}

export default function CollectionClient({ contentType, items }: { contentType: ContentType; items: ContentItem[] }) {
  const router = useRouter();
  const locale = useLocale();
  const { admin: text } = useMessages();
  const editorRef = useRef<HTMLFormElement>(null);
  const [form, setForm] = useState<Record<string, unknown>>(emptyForm(contentType));
  const [editing, setEditing] = useState<number | null>(null);
  const [editorVersion, setEditorVersion] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AdminError | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const isPosts = contentType.name === "posts";
  const published = items.filter(item => item.published).length;
  const titleField = contentType.fields.find(f => f.name === "title") ?? contentType.fields[0];
  const slugField = contentType.fields.find(f => f.type === "slug");
  const publishedField = contentType.fields.find(f => f.name === "published");
  const bodyField = contentType.fields.find(f => f.type === "textarea");
  const previewTitle = isPosts ? getPostField(form, "title", locale) : { text: String(form[titleField.name] ?? ""), language: undefined };
  const previewBody = isPosts ? getPostField(form, "content", locale) : { text: bodyField ? String(form[bodyField.name] ?? "") : "", language: undefined };
  const previewBodyField = isPosts && previewBody.language === "sv" ? "contentSv" : bodyField?.name;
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
    setEditorVersion(version => version + 1);
    setShowForm(true);
    requestAnimationFrame(() => {
      if (document.activeElement !== previouslyFocused) return;
      editorRef.current?.scrollIntoView({ block: "start" });
      editorRef.current?.querySelector("input")?.focus({ preventScroll: true });
    });
  }

  function handleFieldChange(field: FieldDef, value: unknown, richText = false) {
    setForm(prev => {
      const next = { ...prev, [field.name]: value };
      if (richText) next[`${field.name}Format`] = "markdown";
      if (editing === null && field.type !== "slug") {
        const slugField = contentType.fields.find(f => f.type === "slug" && f.slugFrom === field.name);
        if (slugField) next[slugField.name] = slugify(String(value ?? ""));
      }
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const missingBody = contentType.fields.find(field => field.type === "textarea" && field.required && (typeof form[field.name] !== "string" || !String(form[field.name]).trim()));
    if (missingBody) {
      setError({ type: "api", message: `${missingBody.label} is required` });
      document.getElementById(`field-${missingBody.name}`)?.focus();
      return;
    }
    if (isPosts && !isValidArticleInstagramUrl(form.instagramMediaUrl)) {
      setError({ type: "api", message: invalidArticleInstagramUrl });
      document.getElementById("field-instagramMediaUrl")?.focus();
      return;
    }
    setLoading(true);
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

  return (
    <AdminShell activeCollection={contentType.name}>
      <AdminHeader
        eyebrow={isPosts ? text.postsEyebrow : text.notesEyebrow}
        title={<>{isPosts ? text.postsHeading : text.notesHeading} <em>{isPosts ? text.postsAccent : text.notesAccent}.</em></>}
        intro={isPosts ? text.postsIntro : text.notesIntro}
        action={<Button size="adaptive" onClick={() => openEditor()} disabled={loading}>+ {interpolate(text.newItem, { item: singular })}</Button>}
      />
      <dl className="mb-8.75 grid grid-cols-3 border-y border-line">
        <SummaryStat label={text.total} value={items.length} />
        <SummaryStat label={text.live} value={published} highlight />
        <SummaryStat label={text.drafts} value={items.length - published} />
      </dl>
      {notice && <FormMessage tone="success" className="mb-5">{text[notice]}</FormMessage>}
      {error && <FormMessage tone="error" className="mb-5">{errorMessage}</FormMessage>}
      {showForm && (
        <div className="mb-8.75 grid grid-cols-1 items-start gap-5 laptop:grid-cols-[minmax(0,1.35fr)_minmax(280px,1fr)]">
          <EditorPanel ref={editorRef} onSubmit={handleSubmit}>
            <PanelTitle>{editing === null ? text.fresh : text.editHeading} <em>{singular}.</em></PanelTitle>
            {isPosts && <p className="text-[12px] text-muted">{text.translationHint}</p>}
            {contentType.fields.map(field => (
              <div key={field.name}>
                {field.type !== "boolean" && <FieldLabel id={`field-${field.name}-label`} htmlFor={`field-${field.name}`}>{locale === "sv" ? field.labelSv : field.label}{field.required ? " *" : ""}</FieldLabel>}
                <FieldInput key={`${field.name}-${editorVersion}`} field={field} locale={locale} draftHint={text.draftHint} value={form[field.name]} format={getTextFormat(form, field.name)} disabled={loading} instagramMediaHint={text.instagramMediaHint} onChange={(value, richText) => handleFieldChange(field, value, richText)} />
              </div>
            ))}
            {isPosts && <p className="text-[12px] text-muted">{text.visibilityHint}</p>}
            <ButtonGroup>
              <Button type="submit" disabled={loading}>{loading ? text.saving : editing !== null ? text.saveChanges : form.published ? interpolate(text.publishItem, { item: singular }) : text.saveDraft}<Arrow /></Button>
              <Button type="button" variant="outline" disabled={loading} onClick={() => { setShowForm(false); setEditing(null); setForm(emptyForm(contentType)); setError(null); }}>{text.cancel}</Button>
            </ButtonGroup>
          </EditorPanel>
          <aside className="relative flex flex-col gap-3.5 overflow-hidden rounded-panel bg-accent p-5.5 text-background tablet:px-7 tablet:pb-7.5 tablet:pt-6.5 laptop:sticky laptop:top-6 laptop:min-h-90" aria-label={text.preview}>
            <div className="relative flex items-center justify-between gap-3">
              <Eyebrow as="span">{text.livePreview}</Eyebrow>
              <StatusBadge live={Boolean(form.published)} inverse>{form.published ? text.goesLive : text.privateDraft}</StatusBadge>
            </div>
            <FootballMark motion="orbit" className="absolute -right-17.5 -top-15 size-65 text-background opacity-[0.12]" />
            <Eyebrow className="mt-7.5 opacity-70 laptop:mt-17.5">{isPosts ? text.latestFrom : locale === "sv" ? contentType.singularLabelSv : contentType.singularLabel}</Eyebrow>
            {previewTitle.text.trim()
              ? <PreviewTitle lang={previewTitle.language}>{previewTitle.text}</PreviewTitle>
              : <PreviewTitle><span className="text-background/45">{text.previewTitle}</span></PreviewTitle>}
            <div className="relative line-clamp-6 whitespace-pre-wrap text-[14px] wrap-anywhere">
              {previewBody.text.trim()
                ? <RichContent inheritColor language={previewBody.language} text={previewBody.text} format={previewBodyField ? getTextFormat(form, previewBodyField) : "plain"} />
                : <p className="text-background/60">{text.previewBody}</p>}
            </div>
            {isPosts && slugField && <p className="mt-auto border-t border-background/20 pt-4 text-[11px] tracking-[0.04em] wrap-anywhere">/news/{String(form[slugField.name] ?? "") || text.previewSlug}</p>}
          </aside>
        </div>
      )}
      {items.length === 0 && !showForm && (
        <div className="border-y border-line px-5 py-17.5 text-center">
          <FootballMark motion="ball" className="mx-auto mb-5.5 size-17.5 opacity-50" />
          <h2 className="mb-2.5 text-[34px] uppercase">{isPosts ? text.emptyPostsHeading : text.emptyNotesHeading}</h2>
          <p className="mx-auto mb-6 max-w-[45ch] text-[13px] text-muted">{isPosts ? text.emptyPostsCopy : text.emptyNotesCopy}</p>
          <Button variant="outline" onClick={() => openEditor()}>{interpolate(text.createFirst, { item: singular })} <Arrow /></Button>
        </div>
      )}
      <div>{items.map(item => {
        const itemTitle = isPosts ? getPostField(item.data, "title", locale) : { text: String(item.data[titleField.name] ?? ""), language: undefined };
        return (
          <div key={item.id} className="flex flex-col items-start gap-3.75 border-t border-line py-6 tablet:flex-row tablet:items-center tablet:justify-between tablet:gap-6.25">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-sans text-[15px] font-medium wrap-anywhere" lang={itemTitle.text ? itemTitle.language : undefined}>{itemTitle.text || text.untitled}</h2>
                {publishedField && <StatusBadge live={item.published}>{item.published ? text.published : text.draft}</StatusBadge>}
              </div>
              <p className="mt-2.5 text-[11px] text-muted wrap-anywhere">{slugField && `${isPosts ? "/news/" : ""}${item.slug ?? ""} · `}{text.updated} {formatDate(new Date(item.updatedAt), locale)}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              {isPosts && item.published && <ButtonLink size="sm" variant="text" className="px-3" href={`/news/${item.slug}`}>{text.view} <Arrow diagonal /></ButtonLink>}
              <Button size="sm" variant="outline" disabled={loading || deleting !== null} onClick={() => openEditor(item)}>{text.edit}</Button>
              <Button size="sm" variant="danger" disabled={loading || deleting !== null} onClick={() => handleDelete(item)}>{deleting === item.id ? text.deleting : text.delete}</Button>
            </div>
          </div>
        );
      })}</div>
    </AdminShell>
  );
}

function PreviewTitle(props: ComponentProps<"h3">) {
  return <h3 className="relative text-[clamp(32px,3vw,46px)] font-extrabold uppercase italic leading-[0.95] wrap-anywhere" {...props} />;
}
