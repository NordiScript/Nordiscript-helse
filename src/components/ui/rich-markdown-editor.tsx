import * as React from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { marked } from "marked";
import TurndownService from "turndown";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

export interface RichMarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  minHeight?: string;
  placeholder?: string;
}

// Configure turndown for markdown conversion
const turndownService = new TurndownService({
  headingStyle: "atx",
  bulletListMarker: "-",
  codeBlockStyle: "fenced",
});

// Convert markdown to HTML
const markdownToHtml = (markdown: string): string => {
  if (!markdown) return "";
  try {
    return marked.parse(markdown, { async: false }) as string;
  } catch {
    return markdown;
  }
};

// Convert HTML to markdown
const htmlToMarkdown = (html: string): string => {
  if (!html) return "";
  try {
    return turndownService.turndown(html);
  } catch {
    return html;
  }
};

/**
 * A rich text editor that displays formatted markdown (bold headers, bullets, etc.)
 * while allowing direct editing. Preserves visual structure exactly.
 */
const RichMarkdownEditor = React.forwardRef<HTMLDivElement, RichMarkdownEditorProps>(
  ({ value, onChange, className, minHeight = "300px", placeholder }, ref) => {
    const { t } = useTranslation();
    const initialHtml = React.useMemo(() => markdownToHtml(value), [value]);

    const editor = useEditor({
      extensions: [
        StarterKit.configure({
          heading: {
            levels: [1, 2, 3],
          },
        }),
        Placeholder.configure({
          placeholder: placeholder || t("common.noContent"),
        }),
      ],
      content: initialHtml,
      onUpdate: ({ editor }) => {
        const html = editor.getHTML();
        const markdown = htmlToMarkdown(html);
        onChange(markdown);
      },
      editorProps: {
        attributes: {
          class: cn(
            "prose dark:prose-invert max-w-none focus:outline-none font-[Arial] text-base",
            "prose-headings:font-semibold prose-headings:text-foreground prose-headings:font-[Arial]",
            "prose-h1:text-xl prose-h1:leading-snug prose-h1:mt-4 prose-h1:mb-2",
            "prose-h2:text-lg prose-h2:leading-snug prose-h2:mt-3 prose-h2:mb-1.5",
            "prose-h3:text-base prose-h3:leading-snug prose-h3:mt-2 prose-h3:mb-1 prose-h3:font-medium",
            "prose-p:my-2 prose-p:text-foreground/90 prose-p:font-[Arial] prose-p:text-base prose-p:leading-relaxed",
            "prose-ul:my-2 prose-ul:pl-5 prose-ul:list-disc",
            "prose-ol:my-2 prose-ol:pl-5 prose-ol:list-decimal",
            "prose-li:my-0.5 prose-li:text-foreground/90 prose-li:font-[Arial] prose-li:text-base prose-li:leading-relaxed",
            "prose-strong:font-semibold prose-strong:text-foreground"
          ),
        },
      },
    });

    // Update editor content when value prop changes externally
    React.useEffect(() => {
      if (editor && value !== htmlToMarkdown(editor.getHTML())) {
        const newHtml = markdownToHtml(value);
        editor.commands.setContent(newHtml);
      }
    }, [value, editor]);

    return (
      <div 
        ref={ref} 
        className={cn(
          "rounded-md border border-border/60 bg-background px-4 py-3 overflow-auto",
          className
        )}
        style={{ minHeight }}
      >
        <EditorContent editor={editor} className="h-full" />
      </div>
    );
  }
);

RichMarkdownEditor.displayName = "RichMarkdownEditor";

export { RichMarkdownEditor };
