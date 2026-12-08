"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import { useEffect, useState, type ComponentProps } from "react";
import { useMessages } from "@/app/components/locale-provider";
import { Button, ButtonGroup, FieldLabel, FormMessage, Hint, Input } from "@/app/components/ui";
import { cn } from "@/lib/cn";
import { richTextStyles } from "./rich-content";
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
        class: cn(richTextStyles, "min-h-45 p-4 text-[15px] leading-[1.7] text-foreground outline-none [&_:is(h2,h3)]:font-extrabold [&_:is(h2,h3)]:text-foreground [&_a]:text-accent", large && "max-h-[65vh] min-h-87.5 overflow-y-auto"),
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
    <div className="min-w-0 overflow-hidden rounded-control border border-line bg-surface focus-within:border-accent">
      <div className="flex flex-wrap gap-1 border-b border-line p-2" role="toolbar" aria-label={text.toolbar}>
        <ToolbarButton aria-label={text.bold} title={text.bold} aria-pressed={state?.bold ?? false} disabled={unavailable} onClick={() => editor?.chain().focus().toggleBold().run()}><strong>B</strong></ToolbarButton>
        <ToolbarButton aria-label={text.italic} title={text.italic} aria-pressed={state?.italic ?? false} disabled={unavailable} onClick={() => editor?.chain().focus().toggleItalic().run()}><em>I</em></ToolbarButton>
        <ToolbarButton aria-label={text.heading2} title={text.heading2} aria-pressed={state?.heading2 ?? false} disabled={unavailable} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}>H2</ToolbarButton>
        <ToolbarButton aria-label={text.heading3} title={text.heading3} aria-pressed={state?.heading3 ?? false} disabled={unavailable} onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}>H3</ToolbarButton>
        <ToolbarButton aria-label={text.bulletList} title={text.bulletList} aria-pressed={state?.bulletList ?? false} disabled={unavailable} onClick={() => editor?.chain().focus().toggleBulletList().run()}>•</ToolbarButton>
        <ToolbarButton aria-label={text.orderedList} title={text.orderedList} aria-pressed={state?.orderedList ?? false} disabled={unavailable} onClick={() => editor?.chain().focus().toggleOrderedList().run()}>1.</ToolbarButton>
        <ToolbarButton label aria-label={text.link} title={text.link} aria-pressed={state?.link ?? false} disabled={unavailable || (state?.selectionEmpty && !state?.link)} onClick={openLink}>{text.link}</ToolbarButton>
        <ToolbarButton label disabled={unavailable || !state?.canUndo} onClick={() => editor?.chain().focus().undo().run()}>{text.undo}</ToolbarButton>
        <ToolbarButton label disabled={unavailable || !state?.canRedo} onClick={() => editor?.chain().focus().redo().run()}>{text.redo}</ToolbarButton>
      </div>
      {linkOpen && (
        <div className="flex flex-col gap-2.5 border-b border-line p-4">
          <FieldLabel className={cn("mb-0", large && "text-[14px]")} htmlFor={`${id}-link`}>{text.linkAddress}</FieldLabel>
          <Input id={`${id}-link`} type="text" autoFocus value={linkValue} disabled={disabled} aria-describedby={`${id}-link-help`} onChange={(event) => { setLinkValue(event.target.value); setLinkError(false); }} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); applyLink(); } if (event.key === "Escape") setLinkOpen(false); }} />
          <Hint id={`${id}-link-help`}>{text.linkHelp}</Hint>
          {linkError && <FormMessage tone="error" className={cn(large && "text-[14px]")}>{text.invalidLink}</FormMessage>}
          <ButtonGroup>
            <Button type="button" variant="outline" disabled={disabled} onClick={applyLink}>{text.applyLink}</Button>
            {state?.link && <Button type="button" variant="text" disabled={disabled} onClick={removeLink}>{text.removeLink}</Button>}
            <Button type="button" variant="text" disabled={disabled} onClick={() => setLinkOpen(false)}>{text.cancelLink}</Button>
          </ButtonGroup>
        </div>
      )}
      <EditorContent editor={editor} />
      {tooLong && <FormMessage tone="error" className={cn("px-4 pb-4", large && "text-[14px]")}>{text.tooLong}</FormMessage>}
    </div>
  );
}

function ToolbarButton({ label = false, className, ...props }: ComponentProps<"button"> & { label?: boolean }) {
  return (
    <Button
      type="button"
      variant="text"
      className={cn("min-h-10 min-w-10 p-2 aria-pressed:bg-accent aria-pressed:text-background aria-pressed:hover:text-background disabled:cursor-not-allowed", label ? "text-[12px]" : "text-[14px]", className)}
      onMouseDown={(event) => event.preventDefault()}
      {...props}
    />
  );
}
