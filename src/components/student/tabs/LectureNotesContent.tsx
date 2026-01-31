import React from "react";
import ReactMarkdown from "react-markdown";
import { hasSlideReferences } from "@/utils/slideReferenceParser";
import { SlideEmbed } from "../SlideEmbed";
import { parseMarkdownContent } from "@/lib/markdownUtils";

interface LectureNotesContentProps {
  /** The markdown content to render */
  content: string;
  /** PDF context for rendering slide embeds (optional) */
  pdfSlideContext?: {
    pdfUrl: string;
    totalPages?: number;
    fileName?: string;
  } | null;
  /** Max width for embedded slides */
  slideMaxWidth?: number;
}

/**
 * Renders lecture notes with support for embedded PDF slides.
 * When content contains [SLIDE:X] markers and PDF context is available,
 * those markers are replaced with rendered slide images from the PDF.
 */
export function LectureNotesContent({
  content,
  pdfSlideContext,
  slideMaxWidth = 600,
}: LectureNotesContentProps) {
  // Parse the content to handle JSON structures and clean up formatting
  const parsedContent = parseMarkdownContent(content);
  
  // Check if we have slide references and PDF context
  const shouldRenderSlides = pdfSlideContext?.pdfUrl && hasSlideReferences(parsedContent);

  if (!shouldRenderSlides) {
    // Standard markdown rendering without slide embeds
    return (
      <div className="prose dark:prose-invert max-w-none font-[Arial] text-base
        prose-headings:font-semibold prose-headings:text-foreground prose-headings:font-[Arial]
        prose-h1:text-xl prose-h1:leading-snug prose-h1:mt-5 prose-h1:mb-2
        prose-h2:text-lg prose-h2:leading-snug prose-h2:mt-4 prose-h2:mb-2
        prose-h3:text-base prose-h3:leading-snug prose-h3:mt-3 prose-h3:mb-1.5 prose-h3:font-medium
        prose-p:my-2 prose-p:text-foreground/90 prose-p:font-[Arial] prose-p:text-base prose-p:leading-relaxed
        prose-ul:my-2 prose-ul:pl-5 prose-ul:list-disc
        prose-li:my-0.5 prose-li:text-foreground/90 prose-li:font-[Arial] prose-li:text-base prose-li:leading-relaxed
        prose-strong:font-semibold prose-strong:text-foreground">
        <ReactMarkdown>{parsedContent}</ReactMarkdown>
      </div>
    );
  }

  // Parse parsedContent and render with slide embeds
  // Regex pattern matches: [SLIDE:X], [LYSBILDE:X], (slide X), (lysbilde X)
  const slidePattern = /\[(?:SLIDE|LYSBILDE):?\s*(\d+)\]|\((?:slide|lysbilde)\s+(\d+)\)/gi;
  
  // Split parsedContent by slide references
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let keyIndex = 0;
  
  // Create a copy of the pattern for iteration
  const regex = new RegExp(slidePattern.source, slidePattern.flags);
  
  let match;
  while ((match = regex.exec(parsedContent)) !== null) {
    // Add markdown content before the match
    if (match.index > lastIndex) {
      const textBefore = parsedContent.slice(lastIndex, match.index);
      parts.push(
        <div 
          key={`text-${keyIndex++}`}
          className="prose dark:prose-invert max-w-none font-[Arial] text-base
            prose-headings:font-semibold prose-headings:text-foreground prose-headings:font-[Arial]
            prose-h1:text-xl prose-h1:leading-snug prose-h1:mt-5 prose-h1:mb-2
            prose-h2:text-lg prose-h2:leading-snug prose-h2:mt-4 prose-h2:mb-2
            prose-h3:text-base prose-h3:leading-snug prose-h3:mt-3 prose-h3:mb-1.5 prose-h3:font-medium
            prose-p:my-2 prose-p:text-foreground/90 prose-p:font-[Arial] prose-p:text-base prose-p:leading-relaxed
            prose-ul:my-2 prose-ul:pl-5 prose-ul:list-disc
            prose-li:my-0.5 prose-li:text-foreground/90 prose-li:font-[Arial] prose-li:text-base prose-li:leading-relaxed
            prose-strong:font-semibold prose-strong:text-foreground"
        >
          <ReactMarkdown>{textBefore}</ReactMarkdown>
        </div>
      );
    }

    // Extract slide number from either capture group
    const slideNumber = parseInt(match[1] || match[2], 10);
    
    // Validate slide number
    if (slideNumber > 0 && (!pdfSlideContext.totalPages || slideNumber <= pdfSlideContext.totalPages)) {
      // Add slide embed
      parts.push(
        <SlideEmbed
          key={`slide-${slideNumber}-${keyIndex++}`}
          pdfUrl={pdfSlideContext.pdfUrl}
          pageNumber={slideNumber}
          maxWidth={slideMaxWidth}
          showSlideNumber={true}
          className="my-4"
        />
      );
    } else {
      // Invalid slide number - keep original text
      parts.push(
        <span key={`invalid-${keyIndex++}`} className="text-muted-foreground italic">
          {match[0]}
        </span>
      );
    }

    lastIndex = match.index + match[0].length;
  }

  // Add remaining content after last match
  if (lastIndex < parsedContent.length) {
    const textAfter = parsedContent.slice(lastIndex);
    parts.push(
      <div 
        key={`text-${keyIndex++}`}
        className="prose dark:prose-invert max-w-none font-[Arial] text-base
          prose-headings:font-semibold prose-headings:text-foreground prose-headings:font-[Arial]
          prose-h1:text-xl prose-h1:leading-snug prose-h1:mt-5 prose-h1:mb-2
          prose-h2:text-lg prose-h2:leading-snug prose-h2:mt-4 prose-h2:mb-2
          prose-h3:text-base prose-h3:leading-snug prose-h3:mt-3 prose-h3:mb-1.5 prose-h3:font-medium
          prose-p:my-2 prose-p:text-foreground/90 prose-p:font-[Arial] prose-p:text-base prose-p:leading-relaxed
          prose-ul:my-2 prose-ul:pl-5 prose-ul:list-disc
          prose-li:my-0.5 prose-li:text-foreground/90 prose-li:font-[Arial] prose-li:text-base prose-li:leading-relaxed
          prose-strong:font-semibold prose-strong:text-foreground"
      >
        <ReactMarkdown>{textAfter}</ReactMarkdown>
      </div>
    );
  }

  // If no matches found, return standard markdown
  if (parts.length === 0) {
    return (
      <div className="prose dark:prose-invert max-w-none font-[Arial] text-base
        prose-headings:font-semibold prose-headings:text-foreground prose-headings:font-[Arial]
        prose-h1:text-xl prose-h1:leading-snug prose-h1:mt-5 prose-h1:mb-2
        prose-h2:text-lg prose-h2:leading-snug prose-h2:mt-4 prose-h2:mb-2
        prose-h3:text-base prose-h3:leading-snug prose-h3:mt-3 prose-h3:mb-1.5 prose-h3:font-medium
        prose-p:my-2 prose-p:text-foreground/90 prose-p:font-[Arial] prose-p:text-base prose-p:leading-relaxed
        prose-ul:my-2 prose-ul:pl-5 prose-ul:list-disc
        prose-li:my-0.5 prose-li:text-foreground/90 prose-li:font-[Arial] prose-li:text-base prose-li:leading-relaxed
        prose-strong:font-semibold prose-strong:text-foreground">
        <ReactMarkdown>{parsedContent}</ReactMarkdown>
      </div>
    );
  }

  return <div className="lecture-notes-with-slides">{parts}</div>;
}

export default LectureNotesContent;
