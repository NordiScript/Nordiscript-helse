import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import { GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TextBlock } from './types';
import { useTextBlockDrag, useTextBlockResize, useTextBlockList } from './textblock';

export interface TextBlockHandle {
  indent: () => void;
  outdent: () => void;
}

interface TextBlockComponentProps {
  block: TextBlock;
  isActive: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<TextBlock>) => void;
  onDelete: () => void;
  onMove: (x: number, y: number) => void;
  onResize?: (width: number, height: number) => void;
  onBlurEmpty?: () => void;
}

export const TextBlockComponent = forwardRef<TextBlockHandle, TextBlockComponentProps>(({
  block,
  isActive,
  onSelect,
  onUpdate,
  onDelete,
  onMove,
  onResize,
  onBlurEmpty,
}, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);

  // Use extracted hooks
  const { isDragging, handleDragStart } = useTextBlockDrag({
    containerRef,
    onMove,
  });

  const { isResizing, hasManuallyResized, handleResizeStart } = useTextBlockResize({
    block,
    onResize,
  });

  const { handleIndent, handleOutdent, handleListEnter } = useTextBlockList({
    editorRef,
    onUpdate,
  });

  // Expose indent/outdent methods
  useImperativeHandle(ref, () => ({
    indent: handleIndent,
    outdent: handleOutdent,
  }));

  // Initialize content only once on mount
  const contentInitialized = useRef(false);
  
  useEffect(() => {
    if (editorRef.current && !contentInitialized.current) {
      if (block.content) {
        editorRef.current.innerHTML = block.content;
      }
      contentInitialized.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run on mount, not when content changes

  // Focus editor when block becomes active and place cursor at end
  useEffect(() => {
    if (isActive && editorRef.current) {
      editorRef.current.focus();
      
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(editorRef.current);
      range.collapse(false);
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  }, [isActive]);

  const handleInput = () => {
    if (!editorRef.current) return;
    
    // Check for "- " pattern to convert to bullet point
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const node = range.startContainer;
      
      if (node.nodeType === Node.TEXT_NODE && node.textContent) {
        const text = node.textContent;
        const cursorPos = range.startOffset;
        
        if (cursorPos >= 2) {
          const beforeCursor = text.substring(0, cursorPos);
          const lastLineStart = beforeCursor.lastIndexOf('\n') + 1;
          const currentLineText = beforeCursor.substring(lastLineStart);
          
          if (currentLineText === '- ') {
            const newText = text.substring(0, lastLineStart) + '• ' + text.substring(cursorPos);
            node.textContent = newText;
            
            const newRange = document.createRange();
            newRange.setStart(node, lastLineStart + 2);
            newRange.collapse(true);
            selection.removeAllRanges();
            selection.addRange(newRange);
          }
        }
      }
    }
    
    onUpdate({ content: editorRef.current.innerHTML });
    
    // Auto-expand only if content actually overflows and not manually resized
    if (!hasManuallyResized && editorRef.current) {
      const { scrollHeight, scrollWidth, clientHeight, clientWidth } = editorRef.current;
      
      // Only expand if content is actually overflowing
      const isOverflowingHeight = scrollHeight > clientHeight + 2; // 2px tolerance
      const isOverflowingWidth = scrollWidth > clientWidth + 2;
      
      if (isOverflowingHeight || isOverflowingWidth) {
        const newHeight = isOverflowingHeight ? scrollHeight + 8 : block.height;
        const newWidth = isOverflowingWidth ? Math.min(scrollWidth + 8, 800) : block.width;
        
        onResize?.(newWidth, newHeight);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Handle backspace on empty block
    if (e.key === 'Backspace' && editorRef.current?.textContent === '') {
      e.preventDefault();
      onDelete();
      return;
    }

    // Handle Tab key for indentation
    if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) {
        handleOutdent();
      } else {
        handleIndent();
      }
      return;
    }
    
    // Let Enter key work naturally for line breaks
    // Only intercept for list continuation
    if (e.key === 'Enter' && !e.shiftKey) {
      // Check if we're in a list context
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const node = range.startContainer;
        if (node.nodeType === Node.TEXT_NODE && node.textContent) {
          const text = node.textContent;
          const cursorPos = range.startOffset;
          const beforeCursor = text.substring(0, cursorPos);
          const lastLineStart = beforeCursor.lastIndexOf('\n') + 1;
          const currentLineText = beforeCursor.substring(lastLineStart);
          
          // Only handle list continuation if line starts with bullet/number
          if (/^[•○▪☐◯▫\d]+[.)\s]/.test(currentLineText.trim()) || /^[a-z][.)\s]/i.test(currentLineText.trim())) {
            e.preventDefault();
            handleListEnter(e);
            return;
          }
        }
      }
      // Otherwise let default Enter behavior work (natural line break)
    }
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    const clipboardData = e.clipboardData;
    
    // Check for images in clipboard
    const items = Array.from(clipboardData.items);
    const imageItem = items.find(item => item.type.startsWith('image/'));
    
    if (imageItem) {
      e.preventDefault();
      const file = imageItem.getAsFile();
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64 = event.target?.result as string;
          
          // Insert image at cursor position
          const selection = window.getSelection();
          if (selection && selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            range.deleteContents();
            
            const img = document.createElement('img');
            img.src = base64;
            img.style.maxWidth = '100%';
            img.style.height = 'auto';
            img.style.display = 'block';
            img.style.margin = '8px 0';
            
            range.insertNode(img);
            
            // Move cursor after image
            range.setStartAfter(img);
            range.collapse(true);
            selection.removeAllRanges();
            selection.addRange(range);
            
            // Update content
            if (editorRef.current) {
              onUpdate({ content: editorRef.current.innerHTML });
              
              // Auto-expand to fit image
              if (!hasManuallyResized) {
                const scrollHeight = editorRef.current.scrollHeight;
                const scrollWidth = editorRef.current.scrollWidth;
                onResize?.(
                  Math.max(block.width, scrollWidth + 16),
                  Math.max(block.height, scrollHeight + 16)
                );
              }
            }
          }
        };
        reader.readAsDataURL(file);
      }
      return;
    }
    
    // For text, let the default paste behavior handle it
    // but clean up the HTML afterwards
    const html = clipboardData.getData('text/html');
    const text = clipboardData.getData('text/plain');
    
    if (html) {
      // Let browser handle HTML paste, then update
      setTimeout(() => {
        if (editorRef.current) {
          onUpdate({ content: editorRef.current.innerHTML });
        }
      }, 0);
    } else if (text) {
      // Plain text paste - let default behavior work
      setTimeout(() => {
        if (editorRef.current) {
          onUpdate({ content: editorRef.current.innerHTML });
        }
      }, 0);
    }
  };

  const handleBlur = () => {
    const text = editorRef.current?.textContent?.trim() || '';
    if (text === '' && block.content.replace(/<[^>]*>/g, '').trim() === '') {
      onBlurEmpty?.();
    }
  };

  const fontStyle: React.CSSProperties = {
    fontSize: `${block.fontSize}px`,
    fontFamily: block.fontFamily,
    color: block.color,
    fontWeight: block.isBold ? 'bold' : 'normal',
    fontStyle: block.isItalic ? 'italic' : 'normal',
    textDecoration: block.isUnderline ? 'underline' : 'none',
    textAlign: block.textAlign || 'left',
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "absolute group",
        isActive && "ring-1 ring-[hsl(168,42%,50%,0.4)]",
        (isDragging || isResizing) && "opacity-80"
      )}
      style={{
        left: block.x,
        top: block.y,
        width: block.width,
        height: block.height,
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onKeyDown={(e) => {
        // Handle backspace to delete when block is selected (not editing)
        if (e.key === 'Backspace' && isActive && document.activeElement !== editorRef.current) {
          e.preventDefault();
          onDelete();
        }
      }}
      tabIndex={0}
    >
      {/* Drag handle - click to select block for deletion */}
      <div
        className={cn(
          "absolute -left-6 top-0 h-6 w-6 flex items-center justify-center cursor-grab opacity-0 group-hover:opacity-100 transition-opacity",
          isActive && "opacity-100"
        )}
        onMouseDown={handleDragStart}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
          containerRef.current?.focus();
        }}
      >
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </div>

      {/* Resize handles */}
      <div
        className={cn(
          "absolute right-0 top-0 w-2 h-full cursor-ew-resize opacity-0 group-hover:opacity-100 transition-opacity hover:bg-primary/20",
          isActive && "opacity-100"
        )}
        onMouseDown={(e) => handleResizeStart(e, 'e')}
      />
      <div
        className={cn(
          "absolute bottom-0 left-0 h-2 w-full cursor-ns-resize opacity-0 group-hover:opacity-100 transition-opacity hover:bg-primary/20",
          isActive && "opacity-100"
        )}
        onMouseDown={(e) => handleResizeStart(e, 's')}
      />
      <div
        className={cn(
          "absolute bottom-0 right-0 w-3 h-3 cursor-nwse-resize opacity-0 group-hover:opacity-100 transition-opacity",
          isActive && "opacity-100"
        )}
        onMouseDown={(e) => handleResizeStart(e, 'se')}
      >
        <div className="absolute bottom-0.5 right-0.5 w-2 h-2 border-r-2 border-b-2 border-muted-foreground/50" />
      </div>

      {/* Editable content */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        className={cn(
          "outline-none w-full h-full p-2 bg-transparent overflow-auto font-[Arial]",
          "prose dark:prose-invert max-w-none",
          "prose-headings:font-bold prose-headings:text-foreground prose-headings:my-2 prose-headings:font-[Arial]",
          "prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg prose-h3:font-semibold",
          "prose-p:my-1.5 prose-p:text-foreground/90 prose-p:font-[Arial]",
          "prose-ul:my-2 prose-ul:pl-5 prose-ul:list-disc",
          "prose-ol:my-2 prose-ol:pl-5 prose-ol:list-decimal",
          "prose-li:my-0.5 prose-li:text-foreground/90 prose-li:font-[Arial]",
          "prose-strong:font-semibold prose-strong:text-foreground",
          "[&>*:first-child]:mt-0"
        )}
        style={fontStyle}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        onPaste={handlePaste}
      />
    </div>
  );
});

TextBlockComponent.displayName = 'TextBlockComponent';
