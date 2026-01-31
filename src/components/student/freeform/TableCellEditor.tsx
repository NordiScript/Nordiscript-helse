import React, { useRef, useEffect, useCallback } from 'react';
import type { TextStyleOptions } from './types';

interface TableCellEditorProps {
  value: string;
  onChange: (value: string) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  onFocus: () => void;
  style?: React.CSSProperties;
  textStyle?: TextStyleOptions;
  isActive?: boolean;
  cellRef?: (el: HTMLDivElement | null) => void;
}

export function TableCellEditor({
  value,
  onChange,
  onKeyDown,
  onFocus,
  style,
  textStyle,
  isActive,
  cellRef,
}: TableCellEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const lastSelectionRef = useRef<{ start: number; end: number } | null>(null);

  // Store ref for parent
  useEffect(() => {
    cellRef?.(editorRef.current);
    return () => cellRef?.(null);
  }, [cellRef]);

  // Handle input changes
  const handleInput = useCallback(() => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  }, [onChange]);

  // Apply text style when it changes (while cell is active with selection)
  useEffect(() => {
    if (!isActive || !textStyle || !editorRef.current) return;
    
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    
    const range = selection.getRangeAt(0);
    if (!editorRef.current.contains(range.commonAncestorContainer)) return;
    
    // Only apply style if there's a selection
    if (range.collapsed) return;
    
    // We'll apply formatting through execCommand
    // This is called when toolbar buttons are clicked
  }, [textStyle, isActive]);

  // Focus this cell
  const focus = useCallback(() => {
    editorRef.current?.focus();
  }, []);

  // Expose focus method via ref
  useEffect(() => {
    if (editorRef.current) {
      (editorRef.current as any).focusCell = focus;
    }
  }, [focus]);

  const handleFocus = useCallback(() => {
    onFocus();
  }, [onFocus]);

  const handleKeyDownInternal = useCallback((e: React.KeyboardEvent) => {
    // Handle Tab navigation
    if (e.key === 'Tab') {
      onKeyDown(e);
      return;
    }
    
    // Apply formatting shortcuts
    if (e.metaKey || e.ctrlKey) {
      switch (e.key.toLowerCase()) {
        case 'b':
          e.preventDefault();
          document.execCommand('bold', false);
          handleInput();
          break;
        case 'i':
          e.preventDefault();
          document.execCommand('italic', false);
          handleInput();
          break;
        case 'u':
          e.preventDefault();
          document.execCommand('underline', false);
          handleInput();
          break;
      }
    }
  }, [onKeyDown, handleInput]);

  // Merge the base style with text styling
  const combinedStyle: React.CSSProperties = {
    ...style,
    minWidth: '60px',
    padding: '6px 8px',
    fontSize: '14px',
    outline: 'none',
    backgroundColor: 'transparent',
    cursor: 'text',
  };

  return (
    <div
      ref={editorRef}
      contentEditable
      suppressContentEditableWarning
      className="table-cell-content w-full outline-none"
      style={combinedStyle}
      onInput={handleInput}
      onKeyDown={handleKeyDownInternal}
      onFocus={handleFocus}
      dangerouslySetInnerHTML={{ __html: value }}
    />
  );
}

// Helper to apply text formatting to selection within a cell
export function applyTextFormat(format: 'bold' | 'italic' | 'underline' | 'fontName' | 'fontSize' | 'foreColor', value?: string) {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return false;
  
  switch (format) {
    case 'bold':
      document.execCommand('bold', false);
      break;
    case 'italic':
      document.execCommand('italic', false);
      break;
    case 'underline':
      document.execCommand('underline', false);
      break;
    case 'fontName':
      document.execCommand('fontName', false, value);
      break;
    case 'fontSize':
      // fontSize command uses 1-7 scale, so we wrap in a span with inline style
      document.execCommand('fontSize', false, '7');
      // Find the font elements and replace with span
      const fontElements = document.querySelectorAll('font[size="7"]');
      fontElements.forEach(el => {
        const span = document.createElement('span');
        span.style.fontSize = `${value}px`;
        span.innerHTML = el.innerHTML;
        el.parentNode?.replaceChild(span, el);
      });
      break;
    case 'foreColor':
      document.execCommand('foreColor', false, value);
      break;
  }
  
  return true;
}
