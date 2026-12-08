import { Markdown } from "@tiptap/markdown";
import { Paragraph } from "@tiptap/extension-paragraph";
import StarterKit from "@tiptap/starter-kit";

const LiteralParagraph = Paragraph.extend({
  renderMarkdown(node, helpers, context) {
    // Keep literal block markers and blank lines intact when plain text becomes Markdown.
    const markdown = this.parent?.(node, helpers, context) ?? "";
    return markdown.split("\n").map((line, index, lines) => {
      if (line === "  " && index < lines.length - 1) return "&#32;  ";
      const whitespace = line.match(/^[ \t]+/)?.[0];
      if (whitespace) {
        return whitespace.replace(/ /g, "&#32;").replace(/\t/g, "&#9;") + line.slice(whitespace.length);
      }
      return line.replace(/^([#>+\-=])/, "\\$1")
        .replace(/^(\d{1,9})([.)])(?=[ \t]|$)/, (_, number: string, marker: string) => `${number}\\${marker}`);
    }).join("\n");
  },
});

export const richTextExtensions = [
  StarterKit.configure({
    paragraph: false,
    heading: { levels: [2, 3] },
    link: { openOnClick: false, defaultProtocol: "https" },
    underline: false,
    strike: false,
    code: false,
    codeBlock: false,
    blockquote: false,
    horizontalRule: false,
  }),
  LiteralParagraph,
  Markdown.configure({ markedOptions: { gfm: false } }),
];
