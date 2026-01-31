import { RefObject } from 'react';
import type { TextBlock } from '../types';
import { 
  detectListInfo, 
  getNextListPrefix, 
  getListPrefixForLevel,
} from '../listUtils';

interface UseTextBlockListProps {
  editorRef: RefObject<HTMLDivElement>;
  onUpdate: (updates: Partial<TextBlock>) => void;
}

export function useTextBlockList({ editorRef, onUpdate }: UseTextBlockListProps) {
  // Handle indent - add indentation to current line
  const handleIndent = () => {
    if (!editorRef.current) return;
    
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    
    const range = selection.getRangeAt(0);
    const node = range.startContainer;
    
    if (node.nodeType === Node.TEXT_NODE && node.textContent) {
      const text = node.textContent;
      const cursorPos = range.startOffset;
      const beforeCursor = text.substring(0, cursorPos);
      const lastNewline = beforeCursor.lastIndexOf('\n');
      const lineStart = lastNewline + 1;
      const nextNewline = text.indexOf('\n', cursorPos);
      const lineEnd = nextNewline === -1 ? text.length : nextNewline;
      const currentLine = text.substring(lineStart, lineEnd);
      
      const listInfo = detectListInfo(currentLine);
      
      let newLineContent: string;
      if (listInfo.type) {
        const contentAfterPrefix = currentLine.substring(currentLine.indexOf(listInfo.prefix) + listInfo.prefix.length);
        const newPrefix = getListPrefixForLevel(listInfo.type, listInfo.indentLevel + 1, 0);
        newLineContent = newPrefix + contentAfterPrefix;
      } else {
        newLineContent = '  ' + currentLine;
      }
      
      const newText = text.substring(0, lineStart) + newLineContent + text.substring(lineEnd);
      node.textContent = newText;
      
      const newCursorPos = cursorPos + (newLineContent.length - currentLine.length);
      const newRange = document.createRange();
      newRange.setStart(node, Math.min(newCursorPos, newText.length));
      newRange.collapse(true);
      selection.removeAllRanges();
      selection.addRange(newRange);
      
      onUpdate({ content: editorRef.current.innerHTML });
    }
  };

  // Handle outdent - remove indentation from current line
  const handleOutdent = () => {
    if (!editorRef.current) return;
    
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    
    const range = selection.getRangeAt(0);
    const node = range.startContainer;
    
    if (node.nodeType === Node.TEXT_NODE && node.textContent) {
      const text = node.textContent;
      const cursorPos = range.startOffset;
      const beforeCursor = text.substring(0, cursorPos);
      const lastNewline = beforeCursor.lastIndexOf('\n');
      const lineStart = lastNewline + 1;
      const nextNewline = text.indexOf('\n', cursorPos);
      const lineEnd = nextNewline === -1 ? text.length : nextNewline;
      const currentLine = text.substring(lineStart, lineEnd);
      
      const listInfo = detectListInfo(currentLine);
      
      if (listInfo.indentLevel === 0 && !currentLine.startsWith('  ')) {
        return;
      }
      
      let newLineContent: string;
      if (listInfo.type && listInfo.indentLevel > 0) {
        const contentAfterPrefix = currentLine.substring(currentLine.indexOf(listInfo.prefix) + listInfo.prefix.length);
        const newPrefix = getListPrefixForLevel(listInfo.type, listInfo.indentLevel - 1, 0);
        newLineContent = newPrefix + contentAfterPrefix;
      } else if (currentLine.startsWith('  ')) {
        newLineContent = currentLine.substring(2);
      } else {
        return;
      }
      
      const newText = text.substring(0, lineStart) + newLineContent + text.substring(lineEnd);
      node.textContent = newText;
      
      const newCursorPos = Math.max(lineStart, cursorPos - (currentLine.length - newLineContent.length));
      const newRange = document.createRange();
      newRange.setStart(node, Math.min(newCursorPos, newText.length));
      newRange.collapse(true);
      selection.removeAllRanges();
      selection.addRange(newRange);
      
      onUpdate({ content: editorRef.current.innerHTML });
    }
  };

  // Handle Enter key for list continuation
  const handleListEnter = (e: React.KeyboardEvent) => {
    if (!editorRef.current) return false;
    
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return false;
    
    const range = selection.getRangeAt(0);
    const node = range.startContainer;
    
    let listPrefix = '';
    
    if (node.nodeType === Node.TEXT_NODE && node.textContent) {
      const text = node.textContent;
      const cursorOffset = range.startOffset;
      const beforeCursor = text.substring(0, cursorOffset);
      const lastNewline = beforeCursor.lastIndexOf('\n');
      const currentLine = beforeCursor.substring(lastNewline + 1);
      
      const listInfo = detectListInfo(currentLine);
      
      if (listInfo.type) {
        listPrefix = getNextListPrefix(listInfo);
      }
    }
    
    range.deleteContents();
    
    const br = document.createElement('br');
    range.insertNode(br);
    range.setStartAfter(br);
    range.collapse(true);
    
    if (listPrefix) {
      const prefixNode = document.createTextNode(listPrefix);
      range.insertNode(prefixNode);
      range.setStartAfter(prefixNode);
      range.collapse(true);
    }
    
    selection.removeAllRanges();
    selection.addRange(range);
    
    if (editorRef.current) {
      onUpdate({ content: editorRef.current.innerHTML });
    }
    
    return true;
  };

  return {
    handleIndent,
    handleOutdent,
    handleListEnter,
  };
}
