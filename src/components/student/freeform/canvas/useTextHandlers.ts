import { useCallback, RefObject } from 'react';
import type { TextBlock, TextAlignment, TextStyleOptions } from '../types';
import type { TextBlockHandle } from '../TextBlockComponent';
import type { ListType } from '../FreeformToolbar';

interface UseTextHandlersProps {
  activeBlockId: string | null;
  textBlocks: TextBlock[];
  updateTextBlock: (id: string, updates: Partial<TextBlock>) => void;
  addTextBlock: (x: number, y: number) => string;
  applyStyleToActiveBlock: (style: Partial<TextStyleOptions>) => void;
  textBlockRefs: RefObject<Map<string, TextBlockHandle>>;
  containerRef: RefObject<HTMLDivElement>;
}

export function useTextHandlers({
  activeBlockId,
  textBlocks,
  updateTextBlock,
  addTextBlock,
  applyStyleToActiveBlock,
  textBlockRefs,
  containerRef,
}: UseTextHandlersProps) {
  // Handle list insert
  const handleInsertList = useCallback((type: ListType) => {
    // If there's an active text block, insert list into it
    if (activeBlockId) {
      const block = textBlocks.find(b => b.id === activeBlockId);
      if (block) {
        let prefix = '';
        switch (type) {
          case 'bullet':
            prefix = '• ';
            break;
          case 'numbered':
            prefix = '1. ';
            break;
          case 'letter':
            prefix = 'a. ';
            break;
          case 'checkbox':
            prefix = '☐ ';
            break;
        }
        // Add list prefix to the block content
        const newContent = block.content ? block.content + '<br>' + prefix : prefix;
        updateTextBlock(activeBlockId, { content: newContent });
        return;
      }
    }
    
    // Otherwise, create a new text block with the list
    if (containerRef.current) {
      const x = 100;
      const y = 100 + (textBlocks.length * 50);
      
      let prefix = '';
      switch (type) {
        case 'bullet':
          prefix = '• ';
          break;
        case 'numbered':
          prefix = '1. ';
          break;
        case 'letter':
          prefix = 'a. ';
          break;
        case 'checkbox':
          prefix = '☐ ';
          break;
      }
      
      const newBlockId = addTextBlock(x, y);
      // Update with list content after a short delay to ensure block is created
      setTimeout(() => {
        updateTextBlock(newBlockId, { content: prefix });
      }, 0);
    }
  }, [activeBlockId, textBlocks, updateTextBlock, addTextBlock, containerRef]);

  // Handle highlight
  const handleHighlight = useCallback((color: string) => {
    if (color === 'transparent') {
      document.execCommand('removeFormat', false);
      document.execCommand('hiliteColor', false, 'transparent');
    } else {
      document.execCommand('hiliteColor', false, color);
    }
  }, []);

  // Handle indent/outdent for active text block
  const handleIndent = useCallback(() => {
    if (activeBlockId && textBlockRefs.current) {
      const blockRef = textBlockRefs.current.get(activeBlockId);
      if (blockRef) {
        blockRef.indent();
      }
    }
  }, [activeBlockId, textBlockRefs]);

  const handleOutdent = useCallback(() => {
    if (activeBlockId && textBlockRefs.current) {
      const blockRef = textBlockRefs.current.get(activeBlockId);
      if (blockRef) {
        blockRef.outdent();
      }
    }
  }, [activeBlockId, textBlockRefs]);

  // Handle superscript
  const handleSuperscript = useCallback(() => {
    document.execCommand('superscript', false);
  }, []);

  // Handle subscript
  const handleSubscript = useCallback(() => {
    document.execCommand('subscript', false);
  }, []);

  // Handle text alignment
  const handleTextAlign = useCallback((align: TextAlignment) => {
    if (activeBlockId) {
      const block = textBlocks.find(b => b.id === activeBlockId);
      if (block) {
        updateTextBlock(activeBlockId, { textAlign: align });
      }
    }
    applyStyleToActiveBlock({ textAlign: align });
  }, [activeBlockId, textBlocks, updateTextBlock, applyStyleToActiveBlock]);

  // Handle insert special character
  const handleInsertCharacter = useCallback((char: string) => {
    document.execCommand('insertText', false, char);
  }, []);

  return {
    handleInsertList,
    handleHighlight,
    handleIndent,
    handleOutdent,
    handleSuperscript,
    handleSubscript,
    handleTextAlign,
    handleInsertCharacter,
  };
}
