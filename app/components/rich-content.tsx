import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/cn";
import type { TextFormat } from "@/lib/rich-text";

/** Typography for formatted text. Exported because Tiptap only accepts a class string for its editable root. */
export const richTextStyles = cn(
  "wrap-anywhere [&>*+*]:mt-[1em] [&_:is(h2,h3)]:normal-case [&_:is(h2,h3)]:leading-[1.15] [&_h2]:text-[1.45em] [&_h3]:text-[1.2em]",
  "[&_:is(ul,ol)]:pl-[1.5em] [&_ul]:list-disc [&_ol]:list-decimal [&_li+li]:mt-[0.4em] [&_a]:underline [&_a]:underline-offset-3",
);

export default function RichContent({ text, format, language, article = false, inheritColor = false, className }: {
  text: string;
  format: TextFormat;
  language?: string;
  /** Long-form reading style used on article and policy pages. */
  article?: boolean;
  /** Keep headings and links in the surrounding text colour, e.g. on an accent background. */
  inheritColor?: boolean;
  className?: string;
}) {
  const markdown = format === "markdown";
  return (
    <div
      className={cn(
        article && "whitespace-pre-wrap border-t border-line pt-8.75 text-[18px] leading-[1.85] text-[oklch(0.81_0.01_80)] wrap-anywhere",
        className,
        markdown && richTextStyles,
        markdown && "whitespace-normal [&_p]:whitespace-pre-wrap",
        markdown && (inheritColor ? "[&_:is(h2,h3,a)]:text-inherit" : "[&_:is(h2,h3)]:text-foreground [&_a]:text-accent"),
      )}
      lang={language}
    >
      {markdown ? <ReactMarkdown>{text}</ReactMarkdown> : text}
    </div>
  );
}
