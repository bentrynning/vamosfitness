import ReactMarkdown from "react-markdown";
import type { TextFormat } from "@/lib/rich-text";

export default function RichContent({ text, format, language, className }: {
  text: string;
  format: TextFormat;
  language?: string;
  className: string;
}) {
  return (
    <div className={`${className}${format === "markdown" ? " rich-content" : ""}`} lang={language}>
      {format === "markdown" ? <ReactMarkdown>{text}</ReactMarkdown> : text}
    </div>
  );
}
