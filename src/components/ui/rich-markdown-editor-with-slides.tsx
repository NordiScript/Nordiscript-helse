import * as React from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { marked } from "marked";
import TurndownService from "turndown";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { SlideEmbed } from "@/components/student/SlideEmbed";

export interface PdfSlideContext {
  pdfUrl: string;
  totalPages?: number;
  fileName?: string;
}

export interface RichMarkdownEditorWithSlidesProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  minHeight?: string;
  placeholder?: string;
  pdfSlideContext?: PdfSlideContext | null;
}

// Regex for slide references
const SLIDE_REFERENCE_PATTERN = /\[(?:SLIDE|LYSBILDE):?\s*(\d+)\]|\((?:slide|lysbilde)\s+(\d+)\)/gi;

// Configure turndown for markdown conversion
const turndownService = new TurndownService({
  headingStyle: "atx",
  bulletListMarker: "-",
  codeBlockStyle: "fenced",
});

// Add custom rule to preserve slide markers
turndownService.addRule('slideMarker', {
  filter: (node) => {
    return node.nodeName === 'DIV' && 
           node.getAttribute('data-slide-number') !== null;
  },
  replacement: (content, node) => {
    const slideNumber = (node as Element).getAttribute('data-slide-number');
    return `\n\n[SLIDE:${slideNumber}]\n\n`;
  }
});

// Convert markdown to HTML (without processing slides - we handle those separately)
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
 * Renders content with inline slide embeds for viewing/editing.
 * Slides are shown as images, text is editable with TipTap.
 */
function ContentWithSlides({
  content,
  pdfSlideContext,
  isEditing,
  onContentChange,
  placeholder,
}: {
  content: string;
  pdfSlideContext?: PdfSlideContext | null;
  isEditing: boolean;
  onContentChange: (value: string) => void;
  placeholder?: string;
}) {
  const { t } = useTranslation();
  
  // Parse content into sections (text and slides)
  const sections = React.useMemo(() => {
    if (!content) return [];
    
    const result: Array<{ type: 'text' | 'slide'; content: string; slideNumber?: number }> = [];
    let lastIndex = 0;
    
    // Reset regex
    const regex = new RegExp(SLIDE_REFERENCE_PATTERN.source, SLIDE_REFERENCE_PATTERN.flags);
    let match;
    
    while ((match = regex.exec(content)) !== null) {
      // Add text before match
      if (match.index > lastIndex) {
        const textBefore = content.slice(lastIndex, match.index).trim();
        if (textBefore) {
          result.push({ type: 'text', content: textBefore });
        }
      }
      
      // Add slide
      const slideNumber = parseInt(match[1] || match[2], 10);
      result.push({ type: 'slide', content: match[0], slideNumber });
      
      lastIndex = match.index + match[0].length;
    }
    
    // Add remaining text
    if (lastIndex < content.length) {
      const textAfter = content.slice(lastIndex).trim();
      if (textAfter) {
        result.push({ type: 'text', content: textAfter });
      }
    }
    
    // If no sections found, treat entire content as text
    if (result.length === 0 && content.trim()) {
      result.push({ type: 'text', content: content.trim() });
    }
    
    return result;
  }, [content]);

  // For non-editing mode, combine all text sections back together
  const handleTextSectionChange = React.useCallback((index: number, newText: string) => {
    // Reconstruct the full content with updated text section
    const newContent = sections.map((section, i) => {
      if (i === index && section.type === 'text') {
        return newText;
      }
      if (section.type === 'slide') {
        return `[SLIDE:${section.slideNumber}]`;
      }
      return section.content;
    }).join('\n\n');
    
    onContentChange(newContent);
  }, [sections, onContentChange]);

  if (!pdfSlideContext?.pdfUrl) {
    // No PDF context - use simple rich text editor
    return (
      <SimpleRichTextEditor
        value={content}
        onChange={onContentChange}
        placeholder={placeholder}
      />
    );
  }

  return (
    <div className="space-y-4">
      {sections.map((section, index) => {
        if (section.type === 'slide' && section.slideNumber) {
          return (
            <div key={`slide-${index}-${section.slideNumber}`} className="my-4">
              <SlideEmbed
                pdfUrl={pdfSlideContext.pdfUrl}
                pageNumber={section.slideNumber}
                maxWidth={600}
                showSlideNumber={true}
              />
            </div>
          );
        }
        
        return (
          <TextSection
            key={`text-${index}`}
            content={section.content}
            onChange={(newText) => handleTextSectionChange(index, newText)}
            placeholder={placeholder}
          />
        );
      })}
    </div>
  );
}

/**
 * Editable text section using TipTap
 */
function TextSection({
  content,
  onChange,
  placeholder,
}: {
  content: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  const { t } = useTranslation();
  const initialHtml = React.useMemo(() => markdownToHtml(content), []);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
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

  return (
    <div className="rounded-md border border-border/40 bg-background/50 px-4 py-3">
      <EditorContent editor={editor} className="min-h-[60px]" />
    </div>
  );
}

/**
 * Simple rich text editor without slide support
 */
function SimpleRichTextEditor({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  const { t } = useTranslation();
  const initialHtml = React.useMemo(() => markdownToHtml(value), []);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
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
          "prose dark:prose-invert max-w-none focus:outline-none font-[Arial] text-base min-h-[300px]",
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
    <div className="rounded-md border border-border/60 bg-background px-4 py-3">
      <EditorContent editor={editor} />
    </div>
  );
}

/**
 * A rich text editor that displays formatted markdown with embedded PDF slides.
 * Slides are rendered as images, text is editable with TipTap.
 */
const RichMarkdownEditorWithSlides = React.forwardRef<
  HTMLDivElement,
  RichMarkdownEditorWithSlidesProps
>(({ value, onChange, className, minHeight = "300px", placeholder, pdfSlideContext }, ref) => {
  return (
    <div
      ref={ref}
      className={cn("overflow-auto", className)}
      style={{ minHeight }}
    >
      <ContentWithSlides
        content={value}
        pdfSlideContext={pdfSlideContext}
        isEditing={true}
        onContentChange={onChange}
        placeholder={placeholder}
      />
    </div>
  );
});

RichMarkdownEditorWithSlides.displayName = "RichMarkdownEditorWithSlides";

export { RichMarkdownEditorWithSlides };
