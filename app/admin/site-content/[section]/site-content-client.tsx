"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useRef, useState } from "react";
import { Arrow } from "@/app/components/brand";
import { useMessages } from "@/app/components/locale-provider";
import RichTextEditor from "@/app/components/rich-text-editor";
import { Button, ButtonGroup, ButtonLink, Checkbox, FieldLabel, FormMessage, Hint, Input, Textarea } from "@/app/components/ui";
import { cn } from "@/lib/cn";
import { interpolate, type Locale } from "@/lib/i18n";
import {
  appDetailFields,
  appPageFieldLimits,
  heroFieldLimits,
  heroImageMaxBytes,
  isAppPageCopy,
  isHeroCopy,
  isPrivacyContent,
  privacyContentLimit,
  type AppPageCopy,
  type AppPageField,
  type HeroContent,
  type HeroCopy,
  type HeroField,
  type PrivacyContent,
  type SiteSection,
} from "@/lib/site-content";
import { AdminHeader, AdminShell, EditorPanel, PanelTitle } from "../../admin-ui";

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

function EditorLayout({ section, saving, error, saved, onSubmit, children }: {
  section: SiteSection;
  saving: boolean;
  error: SaveError | null;
  saved: boolean;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  children: React.ReactNode;
}) {
  const { admin, siteEditor: text } = useMessages();
  const page = {
    hero: { title: text.heroTitle, intro: text.heroIntro, href: "/" },
    app: { title: text.appTitle, intro: text.appIntro, href: "/services" },
    privacy: { title: text.privacyTitle, intro: text.privacyIntro, href: "/privacy-notice" },
  }[section];
  return (
    <AdminShell activeSection={section}>
      <AdminHeader
        eyebrow={text.navigation}
        title={page.title}
        intro={page.intro}
        action={<ButtonLink size="adaptive" href={page.href} variant="outline" target="_blank" rel="noopener noreferrer">{text.viewPage} <Arrow diagonal /></ButtonLink>}
      />
      <EditorPanel className="max-w-240" onSubmit={onSubmit}>
        <fieldset className="flex min-w-0 flex-col gap-6.5" disabled={saving}>{children}</fieldset>
        {error && <FormMessage tone="error" className="text-[14px]">{text[error]}</FormMessage>}
        {saved && <FormMessage tone="success" className="text-[14px]">{text.saved}</FormMessage>}
        <ButtonGroup><Button type="submit" disabled={saving}>{saving ? admin.saving : admin.saveChanges} <Arrow /></Button></ButtonGroup>
      </EditorPanel>
    </AdminShell>
  );
}

function SiteLabel({ className, ...props }: React.ComponentProps<"label">) {
  return <FieldLabel className={cn("text-[14px]", className)} {...props} />;
}

function FieldGrid({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("grid grid-cols-1 gap-5 tablet:grid-cols-2", className)} {...props} />;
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
      <div key={name} className={name === "description" ? "tablet:col-span-full" : undefined}>
        <SiteLabel htmlFor={id}>{text.fields[name]}{required ? " *" : ""}</SiteLabel>
        {name === "headline" || name === "description"
          ? <Textarea {...props} rows={name === "headline" ? 3 : 4} />
          : <Input {...props} type="text" />}
      </div>
    );
  }

  return (
    <fieldset className="min-w-0 border-t border-line pt-5">
      <legend className="pr-3 font-heading text-[26px] font-bold">{language === "en" ? text.english : text.swedish}</legend>
      <FieldGrid>{mainHeroFields.map(field)}</FieldGrid>
      <details className="mt-5">
        <summary className="cursor-pointer text-[14px] font-semibold text-foreground">{text.extraText}</summary>
        <FieldGrid className="mt-5">{extraHeroFields.map(field)}</FieldGrid>
      </details>
    </fieldset>
  );
}

export function HeroEditor({ initial }: { initial: HeroContent }) {
  const router = useRouter();
  const { siteEditor: text } = useMessages();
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
    <EditorLayout section="hero" saving={saving} error={error} saved={saved} onSubmit={handleSubmit}>
      <div>
        <PanelTitle>{text.image}</PanelTitle>
        <div className="mt-4.5 grid grid-cols-1 gap-6 tablet:grid-cols-2">
          <div className="relative aspect-16/10 overflow-hidden bg-background"><Image src={imageSrc} alt={text.imagePreview} fill sizes="(max-width: 760px) 100vw, 420px" unoptimized className="object-cover" /></div>
          <div className="min-w-0">
            <SiteLabel htmlFor="hero-image">{text.image}</SiteLabel>
            <Input ref={fileInput} id="hero-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={selectImage} aria-describedby="hero-image-help" />
            <Hint id="hero-image-help" className="mb-5 mt-2.5">{text.imageHelp}</Hint>
            <Checkbox checked={resetImage} onChange={(event) => toggleReset(event.target.checked)}>{text.restoreImage}</Checkbox>
          </div>
        </div>
      </div>
      <Hint>{text.heroTranslationHint} {text.requiredHint}</Hint>
      <HeroFields language="en" copy={copy} onChange={(field, value) => setField("en", field, value)} />
      <HeroFields language="sv" copy={copy} onChange={(field, value) => setField("sv", field, value)} />
    </EditorLayout>
  );
}

export function PrivacyEditor({ initial }: { initial: PrivacyContent }) {
  const router = useRouter();
  const { siteEditor: text } = useMessages();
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
    <EditorLayout section="privacy" saving={saving} error={error} saved={saved} onSubmit={handleSubmit}>
      <Hint>{text.markdownHint} {text.privacyTranslationHint} {text.requiredHint}</Hint>
      <div>
        <SiteLabel id="privacy-en-label" htmlFor="privacy-en">{text.english} {text.notice} *</SiteLabel>
        <RichTextEditor id="privacy-en" labelId="privacy-en-label" language="en" required large disabled={saving} maxLength={privacyContentLimit} value={content.content} format="markdown" onChange={(value) => { setContent(current => ({ ...current, content: value })); setSaved(false); }} />
      </div>
      <div>
        <SiteLabel id="privacy-sv-label" htmlFor="privacy-sv">{text.swedish} {text.notice}</SiteLabel>
        <RichTextEditor id="privacy-sv" labelId="privacy-sv-label" language="sv" large disabled={saving} maxLength={privacyContentLimit} value={content.contentSv} format="markdown" onChange={(value) => { setContent(current => ({ ...current, contentSv: value })); setSaved(false); }} />
      </div>
    </EditorLayout>
  );
}

function AppPageFields({ language, copy, disabled, onChange }: {
  language: Locale;
  copy: AppPageCopy;
  disabled: boolean;
  onChange: (field: AppPageField, value: string) => void;
}) {
  const { siteEditor: text } = useMessages();

  function field(name: AppPageField, label: string, { multiline = false, wide = false } = {}) {
    const id = `app-${language}-${name}`;
    const required = language === "en" && (name === "heading" || name === "intro");
    const props = {
      id,
      lang: language,
      required,
      maxLength: appPageFieldLimits[name],
      value: copy[language][name],
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(name, event.target.value),
    };
    return (
      <div className={wide ? "tablet:col-span-full" : undefined}>
        <SiteLabel htmlFor={id}>{label}{required ? " *" : ""}</SiteLabel>
        {multiline ? <Textarea {...props} rows={4} /> : <Input {...props} type="text" />}
      </div>
    );
  }

  const guideId = `app-${language}-guide`;
  return (
    <fieldset className="min-w-0 border-t border-line pt-5">
      <legend className="pr-3 font-heading text-[26px] font-bold">{language === "en" ? text.english : text.swedish}</legend>
      <div className="flex min-w-0 flex-col gap-5">
        {field("guideTitle", text.appFields.guideTitle)}
        <div>
          <SiteLabel id={`${guideId}-label`} htmlFor={guideId}>{text.appFields.guide}</SiteLabel>
          <RichTextEditor id={guideId} labelId={`${guideId}-label`} language={language} large disabled={disabled} maxLength={appPageFieldLimits.guide} value={copy[language].guide} format="markdown" onChange={(value) => onChange("guide", value)} />
        </div>
      </div>
      <details className="mt-5">
        <summary className="cursor-pointer text-[14px] font-semibold text-foreground">{text.appPageText}</summary>
        <FieldGrid className="mt-5">
          {field("eyebrow", text.fields.eyebrow)}
          {field("heading", text.fields.headline)}
          {field("accent", text.fields.accent)}
          {field("intro", text.fields.description, { multiline: true, wide: true })}
          {appDetailFields.map(([title, body], index) => (
            <Fragment key={title}>
              {field(title, interpolate(text.appFields.detailTitle, { number: String(index + 1) }), { wide: true })}
              {field(body, interpolate(text.appFields.detailCopy, { number: String(index + 1) }), { multiline: true, wide: true })}
            </Fragment>
          ))}
        </FieldGrid>
      </details>
    </fieldset>
  );
}

export function AppPageEditor({ initial }: { initial: AppPageCopy }) {
  const router = useRouter();
  const { siteEditor: text } = useMessages();
  const [copy, setCopy] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<SaveError | null>(null);
  const [saved, setSaved] = useState(false);

  function setField(language: Locale, field: AppPageField, value: string) {
    setCopy((current) => ({ ...current, [language]: { ...current[language], [field]: value } }));
    setSaved(false);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    if (!isAppPageCopy(copy)) {
      setError("invalidContent");
      return;
    }
    setSaving(true);
    const form = new FormData();
    form.set("content", JSON.stringify(copy));
    const result = await saveSiteContent("app", form);
    if (!result.ok) {
      setError(result.error);
    } else {
      setSaved(true);
      router.refresh();
    }
    setSaving(false);
  }

  return (
    <EditorLayout section="app" saving={saving} error={error} saved={saved} onSubmit={handleSubmit}>
      <Hint>{text.guideHint} {text.markdownHint} {text.appTranslationHint} {text.requiredHint}</Hint>
      <AppPageFields language="en" copy={copy} disabled={saving} onChange={(field, value) => setField("en", field, value)} />
      <AppPageFields language="sv" copy={copy} disabled={saving} onChange={(field, value) => setField("sv", field, value)} />
    </EditorLayout>
  );
}
