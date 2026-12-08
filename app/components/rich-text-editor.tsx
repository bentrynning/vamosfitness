"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import { useEffect, useState } from "react";
import { useMessages } from "@/app/components/locale-provider";
import { Button, Input } from "@/app/components/ui";
import type { Locale } from "@/lib/i18n";
import { plainTextDocument, type TextFormat } from "@/lib/rich-text";
import { richTextExtensions } from "@/lib/tiptap-extensions";

export default function RichTextEditor({ id, labelId, language, value, format, onChange, required = false, disabled = false, maxLength, large = false }: {
  id: string;
  labelId: string;
  language?: Locale;
  value: string;
  format: TextFormat;
  onChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  maxLength?: number;
  large?: boolean;
}) {
  const { richText: text } = useMessages();
  const [initial] = useState(() => ({ value, format }));
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkValue, setLinkValue] = useState("");
  const [linkError, setLinkError] = useState(false);
  const editor = useEditor({
    extensions: richTextExtensions,
    immediatelyRender: false,
    content: initial.format === "markdown" ? initial.value : plainTextDocument(initial.value),
    contentType: initial.format === "markdown" ? "markdown" : "json",
    editorProps: {
      attributes: {
        id,
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": labelId,
        "aria-required": required ? "true" : "false",
        ...(language ? { lang: language } : {}),
      },
    },
    onUpdate: ({ editor: current }) => onChange(current.isEmpty ? "" : current.getMarkdown()),
  });
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => current ? {
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      heading2: current.isActive("heading", { level: 2 }),
      heading3: current.isActive("heading", { level: 3 }),
      bulletList: current.isActive("bulletList"),
      orderedList: current.isActive("orderedList"),
      link: current.isActive("link"),
      selectionEmpty: current.state.selection.empty,
      canUndo: current.can().undo(),
      canRedo: current.can().redo(),
    } : null,
  });

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!disabled, false);
    editor.view.dom.setAttribute("aria-readonly", disabled ? "true" : "false");
  }, [editor, disabled]);

  function openLink() {
    if (!editor) return;
    const href: unknown = editor.getAttributes("link").href;
    setLinkValue(typeof href === "string" ? href : "");
    setLinkError(false);
    setLinkOpen(true);
  }

  function applyLink() {
    if (!editor) return;
    const href = linkValue.trim();
    if (!/^(https?:\/\/[^\s]+|mailto:[^\s@]+@[^\s@]+|tel:[+\d().-]+|\/(?!\/)[^\s]*|#[^\s]+)$/i.test(href)) {
      setLinkError(true);
      return;
    }
    if (!editor.chain().focus().extendMarkRange("link").setLink({ href }).run()) {
      setLinkError(true);
      return;
    }
    setLinkOpen(false);
  }

  function removeLink() {
    editor?.chain().focus().extendMarkRange("link").unsetLink().run();
    setLinkOpen(false);
  }

  const unavailable = !editor || disabled;
  const tooLong = maxLength !== undefined && value.length > maxLength;
  return (
    <div className={`rich-editor${large ? " rich-editor-large" : ""}`}>
      <div className="rich-toolbar" role="toolbar" aria-label={text.toolbar}>
        <Button type="button" variant="text" className="rich-tool" aria-label={text.bold} title={text.bold} aria-pressed={state?.bold ?? false} disabled={unavailable} onMouseDown={(event) => event.preventDefault()} onClick={() => editor?.chain().focus().toggleBold().run()}><strong>B</strong></Button>
        <Button type="button" variant="text" className="rich-tool" aria-label={text.italic} title={text.italic} aria-pressed={state?.italic ?? false} disabled={unavailable} onMouseDown={(event) => event.preventDefault()} onClick={() => editor?.chain().focus().toggleItalic().run()}><em>I</em></Button>
        <Button type="button" variant="text" className="rich-tool" aria-label={text.heading2} title={text.heading2} aria-pressed={state?.heading2 ?? false} disabled={unavailable} onMouseDown={(event) => event.preventDefault()} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}>H2</Button>
        <Button type="button" variant="text" className="rich-tool" aria-label={text.heading3} title={text.heading3} aria-pressed={state?.heading3 ?? false} disabled={unavailable} onMouseDown={(event) => event.preventDefault()} onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}>H3</Button>
        <Button type="button" variant="text" className="rich-tool" aria-label={text.bulletList} title={text.bulletList} aria-pressed={state?.bulletList ?? false} disabled={unavailable} onMouseDown={(event) => event.preventDefault()} onClick={() => editor?.chain().focus().toggleBulletList().run()}>•</Button>
        <Button type="button" variant="text" className="rich-tool" aria-label={text.orderedList} title={text.orderedList} aria-pressed={state?.orderedList ?? false} disabled={unavailable} onMouseDown={(event) => event.preventDefault()} onClick={() => editor?.chain().focus().toggleOrderedList().run()}>1.</Button>
        <Button type="button" variant="text" className="rich-tool rich-tool-label" aria-label={text.link} title={text.link} aria-pressed={state?.link ?? false} disabled={unavailable || (state?.selectionEmpty && !state?.link)} onMouseDown={(event) => event.preventDefault()} onClick={openLink}>{text.link}</Button>
        <Button type="button" variant="text" className="rich-tool rich-tool-label" disabled={unavailable || !state?.canUndo} onMouseDown={(event) => event.preventDefault()} onClick={() => editor?.chain().focus().undo().run()}>{text.undo}</Button>
        <Button type="button" variant="text" className="rich-tool rich-tool-label" disabled={unavailable || !state?.canRedo} onMouseDown={(event) => event.preventDefault()} onClick={() => editor?.chain().focus().redo().run()}>{text.redo}</Button>
      </div>
      {linkOpen && (
        <div className="rich-link">
          <label className="field-label" htmlFor={`${id}-link`}>{text.linkAddress}</label>
          <Input id={`${id}-link`} type="text" autoFocus value={linkValue} disabled={disabled} aria-describedby={`${id}-link-help`} onChange={(event) => { setLinkValue(event.target.value); setLinkError(false); }} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); applyLink(); } if (event.key === "Escape") setLinkOpen(false); }} />
          <p id={`${id}-link-help`} className="site-hint">{text.linkHelp}</p>
          {linkError && <p className="form-error" role="alert">{text.invalidLink}</p>}
          <div className="editor-actions">
            <Button type="button" variant="outline" disabled={disabled} onClick={applyLink}>{text.applyLink}</Button>
            {state?.link && <Button type="button" variant="text" disabled={disabled} onClick={removeLink}>{text.removeLink}</Button>}
            <Button type="button" variant="text" disabled={disabled} onClick={() => setLinkOpen(false)}>{text.cancelLink}</Button>
          </div>
        </div>
      )}
      <EditorContent editor={editor} />
      {tooLong && <p className="form-error rich-limit" role="alert">{text.tooLong}</p>}
    </div>
  );
}
