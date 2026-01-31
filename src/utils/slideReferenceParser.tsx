import React, { ReactNode } from 'react';
import { SlideEmbed } from '@/components/student/SlideEmbed';

/**
 * Regex pattern to match slide references in AI-generated content.
 * Supports formats:
 * - [SLIDE:1], [SLIDE:12], [SLIDE:123]
 * - [LYSBILDE:1], [LYSBILDE:12]
 * - (slide 1), (lysbilde 3)
 */
const SLIDE_REFERENCE_PATTERN = /\[(?:SLIDE|LYSBILDE):?\s*(\d+)\]|\((?:slide|lysbilde)\s+(\d+)\)/gi;

export interface SlideReferenceContext {
  /** URL to the PDF file for rendering slides */
  pdfUrl: string;
  /** Total number of pages in the PDF */
  totalPages?: number;
  /** Max width for slide embeds */
  maxWidth?: number;
}

export interface ParsedContent {
  /** Array of text and SlideEmbed elements */
  elements: ReactNode[];
  /** Slide numbers that were referenced */
  referencedSlides: number[];
}

/**
 * Parses AI-generated text content and replaces slide references with SlideEmbed components.
 * 
 * @param content - The AI-generated text content to parse
 * @param context - Context containing PDF URL and optional settings
 * @returns ParsedContent with elements array and list of referenced slides
 * 
 * @example
 * const result = parseSlideReferences(
 *   "Her er et viktig konsept [SLIDE:3] som vi diskuterte.",
 *   { pdfUrl: "https://storage.example.com/lecture.pdf" }
 * );
 * // result.elements will contain text + SlideEmbed components
 */
export function parseSlideReferences(
  content: string,
  context: SlideReferenceContext
): ParsedContent {
  if (!content || !context.pdfUrl) {
    return {
      elements: [content],
      referencedSlides: [],
    };
  }

  const elements: ReactNode[] = [];
  const referencedSlides: number[] = [];
  let lastIndex = 0;
  let keyIndex = 0;

  // Reset regex state
  SLIDE_REFERENCE_PATTERN.lastIndex = 0;

  let match;
  while ((match = SLIDE_REFERENCE_PATTERN.exec(content)) !== null) {
    // Add text before the match
    if (match.index > lastIndex) {
      elements.push(content.slice(lastIndex, match.index));
    }

    // Extract slide number (from either capture group)
    const slideNumber = parseInt(match[1] || match[2], 10);
    
    // Validate slide number
    if (slideNumber > 0 && (!context.totalPages || slideNumber <= context.totalPages)) {
      referencedSlides.push(slideNumber);
      
      elements.push(
        <SlideEmbed
          key={`slide-${slideNumber}-${keyIndex++}`}
          pdfUrl={context.pdfUrl}
          pageNumber={slideNumber}
          maxWidth={context.maxWidth || 600}
          showSlideNumber={true}
        />
      );
    } else {
      // Invalid slide number - keep original text
      elements.push(match[0]);
    }

    lastIndex = match.index + match[0].length;
  }

  // Add remaining text after last match
  if (lastIndex < content.length) {
    elements.push(content.slice(lastIndex));
  }

  // If no matches found, return original content
  if (elements.length === 0) {
    elements.push(content);
  }

  return {
    elements,
    referencedSlides: [...new Set(referencedSlides)].sort((a, b) => a - b),
  };
}

/**
 * React component that renders content with slide references replaced by SlideEmbed components.
 */
interface SlideReferenceRendererProps {
  /** The AI-generated text content */
  content: string;
  /** PDF URL for rendering slides */
  pdfUrl: string;
  /** Total pages in the PDF (optional, for validation) */
  totalPages?: number;
  /** Max width for slide embeds */
  maxWidth?: number;
  /** CSS class for the wrapper */
  className?: string;
}

export function SlideReferenceRenderer({
  content,
  pdfUrl,
  totalPages,
  maxWidth = 600,
  className,
}: SlideReferenceRendererProps): JSX.Element {
  const { elements } = parseSlideReferences(content, {
    pdfUrl,
    totalPages,
    maxWidth,
  });

  return (
    <div className={className}>
      {elements.map((element, index) => (
        <React.Fragment key={index}>
          {element}
        </React.Fragment>
      ))}
    </div>
  );
}

/**
 * Checks if content contains any slide references.
 */
export function hasSlideReferences(content: string): boolean {
  if (!content) return false;
  SLIDE_REFERENCE_PATTERN.lastIndex = 0;
  return SLIDE_REFERENCE_PATTERN.test(content);
}

/**
 * Extracts all slide numbers referenced in the content without parsing.
 */
export function extractSlideNumbers(content: string): number[] {
  if (!content) return [];
  
  const slideNumbers: number[] = [];
  SLIDE_REFERENCE_PATTERN.lastIndex = 0;
  
  let match;
  while ((match = SLIDE_REFERENCE_PATTERN.exec(content)) !== null) {
    const num = parseInt(match[1] || match[2], 10);
    if (num > 0 && !slideNumbers.includes(num)) {
      slideNumbers.push(num);
    }
  }
  
  return slideNumbers.sort((a, b) => a - b);
}
