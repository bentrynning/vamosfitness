"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Arrow } from "@/app/components/brand";
import { useMessages } from "@/app/components/locale-provider";
import RichTextEditor from "@/app/components/rich-text-editor";
import { Button, ButtonLink, Input, Textarea } from "@/app/components/ui";
import type { Locale } from "@/lib/i18n";
import {
  heroFieldLimits,
  heroImageMaxBytes,
  isHeroCopy,
  isPrivacyContent,
  privacyContentLimit,
  type HeroContent,
  type HeroCopy,
  type HeroField,
  type PrivacyContent,
  type SiteSection,
} from "@/lib/site-content";
import AdminSidebar from "../../admin-sidebar";

type SaveError = "invalidContent" | "invalidImage" | "imageTooLarge" | "saveFailed" | "saveConnectionError" | "sessionExpired";
type SaveResult = { ok: true; imageVersion?: string | null } | { ok: false; error: SaveError };

async function saveSiteContent(section: SiteSection, content: FormData): Promise<SaveResult> {
  let response: Response;
  try {
    response = await fetch(`/api/site-content/${section}`, { method: "PUT", body: content });
  } catch {
    return { ok: false, error: "saveConnectionError" };
  }
  if (response.status === 401) return { ok: false, error: "sessionExpired" };
  if (!response.ok) {
    let data: unknown;
    try {
      data = await response.json();
    } catch {
      return { ok: false, error: "saveFailed" };
    }
    if (typeof data === "object" && data !== null && "error" in data
      && (data.error === "invalidContent" || data.error === "invalidImage" || data.error === "imageTooLarge")) {
      return { ok: false, error: data.error };
    }
    return { ok: false, error: "saveFailed" };
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    return { ok: false, error: "saveFailed" };
  }
  if (typeof data !== "object" || data === null || !("ok" in data) || data.ok !== true) {
    return { ok: false, error: "saveFailed" };
  }
  if (section === "hero") {
    if (!("imageVersion" in data) || (data.imageVersion !== null
      && (typeof data.imageVersion !== "string" || !/^[a-f0-9]{64}$/.test(data.imageVersion)))) {
      return { ok: false, error: "saveFailed" };
    }
    return { ok: true, imageVersion: data.imageVersion };
  }
  return { ok: true };
}

function EditorLayout({ section, children }: { section: SiteSection; children: React.ReactNode }) {
  const { admin, siteEditor: text } = useMessages();
  const hero = section === "hero";
  return (
    <div className="admin-shell">
      <AdminSidebar activeSection={section} />
      <main className="admin-main">
        <div className="admin-topbar"><span>{admin.teamSpace}</span><span>{admin.keepMoving}</span></div>
        <div className="admin-heading">
          <div>
            <p className="eyebrow accent">{text.navigation}</p>
            <h1>{hero ? text.heroTitle : text.privacyTitle}</h1>
            <p>{hero ? text.heroIntro : text.privacyIntro}</p>
          </div>
          <ButtonLink href={hero ? "/" : "/privacy-notice"} variant="outline" target="_blank" rel="noopener noreferrer">{text.viewPage} <Arrow diagonal /></ButtonLink>
        </div>
        {children}
      </main>
    </div>
  );
}

const mainHeroFields: HeroField[] = ["eyebrow", "headline", "accent", "description", "imageAlt"];
const extraHeroFields: HeroField[] = ["primaryButton", "secondaryButton", "footnote", "stampTop", "stampBottom", "caption"];

function HeroFields({ language, copy, onChange }: {
  language: Locale;
  copy: HeroCopy;
  onChange: (field: HeroField, value: string) => void;
}) {
  const { siteEditor: text } = useMessages();

  function field(name: HeroField) {
    const id = `hero-${language}-${name}`;
    const required = language === "en" && (name === "headline" || name === "description" || name === "imageAlt");
    const props = {
      id,
      lang: language,
      required,
      maxLength: heroFieldLimits[name],
      value: copy[language][name],
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(name, event.target.value),
    };
    return (
      <div key={name} className={name === "description" ? "site-field-wide" : undefined}>
        <label className="field-label" htmlFor={id}>{text.fields[name]}{required ? " *" : ""}</label>
        {name === "headline" || name === "description"
          ? <Textarea {...props} rows={name === "headline" ? 3 : 4} />
          : <Input {...props} type="text" />}
      </div>
    );
  }

  return (
    <fieldset className="site-language">
      <legend>{language === "en" ? text.english : text.swedish}</legend>
      <div className="site-fields">{mainHeroFields.map(field)}</div>
      <details className="site-extra-fields">
        <summary>{text.extraText}</summary>
        <div className="site-fields">{extraHeroFields.map(field)}</div>
      </details>
    </fieldset>
  );
}

export function HeroEditor({ initial }: { initial: HeroContent }) {
  const router = useRouter();
  const { admin, siteEditor: text } = useMessages();
  const [copy, setCopy] = useState(initial.copy);
  const [imageVersion, setImageVersion] = useState(initial.imageVersion);
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [resetImage, setResetImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<SaveError | null>(null);
  const [saved, setSaved] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  function setField(language: Locale, field: HeroField, value: string) {
    setCopy((current) => ({ ...current, [language]: { ...current[language], [field]: value } }));
    setSaved(false);
  }

  function selectImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setError(null);
    setSaved(false);
    setResetImage(false);
    if (file && file.size > heroImageMaxBytes) {
      event.target.value = "";
      setImage(null);
      setPreview(null);
      setError("imageTooLarge");
      return;
    }
    setImage(file);
    setPreview(file ? URL.createObjectURL(file) : null);
  }

  function toggleReset(checked: boolean) {
    setResetImage(checked);
    setSaved(false);
    setError(null);
    if (checked) {
      setImage(null);
      setPreview(null);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    if (!isHeroCopy(copy)) {
      setError("invalidContent");
      return;
    }
    setSaving(true);
    const content = new FormData();
    content.set("content", JSON.stringify(copy));
    if (image) content.set("image", image);
    if (resetImage) content.set("resetImage", "true");
    const result = await saveSiteContent("hero", content);
    if (!result.ok) {
      setError(result.error);
    } else {
      setImageVersion(result.imageVersion ?? null);
      setImage(null);
      setPreview(null);
      setResetImage(false);
      if (fileInput.current) fileInput.current.value = "";
      setSaved(true);
      router.refresh();
    }
    setSaving(false);
  }

  const imageSrc = preview ?? (!resetImage && imageVersion
    ? `/api/hero-image?v=${imageVersion}`
    : "/images/football-player.jpg");

  return (
    <EditorLayout section="hero">
      <form className="editor site-editor" onSubmit={handleSubmit}>
        <fieldset className="site-editor-content" disabled={saving}>
          <div>
            <h2>{text.image}</h2>
            <div className="site-image-editor">
              <div className="site-image-preview"><Image src={imageSrc} alt={text.imagePreview} fill sizes="(max-width: 760px) 100vw, 420px" unoptimized /></div>
              <div className="site-image-controls">
                <label className="field-label" htmlFor="hero-image">{text.image}</label>
                <Input ref={fileInput} id="hero-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={selectImage} aria-describedby="hero-image-help" />
                <p id="hero-image-help" className="site-hint">{text.imageHelp}</p>
                <label className="checkbox-label"><input type="checkbox" checked={resetImage} onChange={(event) => toggleReset(event.target.checked)} />{text.restoreImage}</label>
              </div>
            </div>
          </div>
          <p className="site-hint">{text.heroTranslationHint} {text.requiredHint}</p>
          <HeroFields language="en" copy={copy} onChange={(field, value) => setField("en", field, value)} />
          <HeroFields language="sv" copy={copy} onChange={(field, value) => setField("sv", field, value)} />
        </fieldset>
        {error && <p className="form-error" role="alert">{text[error]}</p>}
        {saved && <p className="form-success" role="status">{text.saved}</p>}
        <div className="editor-actions"><Button type="submit" disabled={saving}>{saving ? admin.saving : admin.saveChanges} <Arrow /></Button></div>
      </form>
    </EditorLayout>
  );
}

export function PrivacyEditor({ initial }: { initial: PrivacyContent }) {
  const router = useRouter();
  const { admin, siteEditor: text } = useMessages();
  const [content, setContent] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<SaveError | null>(null);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    if (!isPrivacyContent(content)) {
      setError("invalidContent");
      return;
    }
    setSaving(true);
    const form = new FormData();
    form.set("content", JSON.stringify(content));
    const result = await saveSiteContent("privacy", form);
    if (!result.ok) {
      setError(result.error);
    } else {
      setSaved(true);
      router.refresh();
    }
    setSaving(false);
  }

  return (
    <EditorLayout section="privacy">
      <form className="editor site-editor" onSubmit={handleSubmit}>
        <fieldset className="site-editor-content" disabled={saving}>
          <p className="site-hint">{text.markdownHint} {text.privacyTranslationHint} {text.requiredHint}</p>
          <div>
            <label id="privacy-en-label" className="field-label" htmlFor="privacy-en">{text.english} {text.notice} *</label>
            <RichTextEditor id="privacy-en" labelId="privacy-en-label" language="en" required large disabled={saving} maxLength={privacyContentLimit} value={content.content} format="markdown" onChange={(value) => { setContent(current => ({ ...current, content: value })); setSaved(false); }} />
          </div>
          <div>
            <label id="privacy-sv-label" className="field-label" htmlFor="privacy-sv">{text.swedish} {text.notice}</label>
            <RichTextEditor id="privacy-sv" labelId="privacy-sv-label" language="sv" large disabled={saving} maxLength={privacyContentLimit} value={content.contentSv} format="markdown" onChange={(value) => { setContent(current => ({ ...current, contentSv: value })); setSaved(false); }} />
          </div>
        </fieldset>
        {error && <p className="form-error" role="alert">{text[error]}</p>}
        {saved && <p className="form-success" role="status">{text.saved}</p>}
        <div className="editor-actions"><Button type="submit" disabled={saving}>{saving ? admin.saving : admin.saveChanges} <Arrow /></Button></div>
      </form>
    </EditorLayout>
  );
}
