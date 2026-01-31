import React, { useRef, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { X, GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FormulaEditorProps {
  id: string;
  x: number;
  y: number;
  content: string;
  isActive: boolean;
  onSelect: () => void;
  onUpdate: (content: string) => void;
  onDelete: () => void;
  onMove: (x: number, y: number) => void;
}

// Subscript and superscript character maps
const SUPERSCRIPT_MAP: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
  'n': 'ⁿ', 'i': 'ⁱ', 'x': 'ˣ', 'y': 'ʸ',
};

const SUBSCRIPT_MAP: Record<string, string> = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
  '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
  '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎',
  'a': 'ₐ', 'e': 'ₑ', 'h': 'ₕ', 'i': 'ᵢ', 'j': 'ⱼ',
  'k': 'ₖ', 'l': 'ₗ', 'm': 'ₘ', 'n': 'ₙ', 'o': 'ₒ',
  'p': 'ₚ', 'r': 'ᵣ', 's': 'ₛ', 't': 'ₜ', 'u': 'ᵤ',
  'v': 'ᵥ', 'x': 'ₓ',
};

// Math symbol shortcuts
const SYMBOL_SHORTCUTS: Record<string, string> = {
  '->': '→',
  '<-': '←',
  '<->': '↔',
  '=>': '⇒',
  '<=': '≤',
  '>=': '≥',
  '!=': '≠',
  '~=': '≈',
  '+-': '±',
  'inf': '∞',
  'sqrt': '√',
  'sum': '∑',
  'prod': '∏',
  'int': '∫',
  'delta': 'Δ',
  'Delta': 'Δ',
  'alpha': 'α',
  'beta': 'β',
  'gamma': 'γ',
  'theta': 'θ',
  'lambda': 'λ',
  'mu': 'μ',
  'pi': 'π',
  'sigma': 'σ',
  'omega': 'ω',
  'phi': 'φ',
  'psi': 'ψ',
  'deg': '°',
  '...': '…',
  'x ': '×',
  '/ ': '÷',
};

export function FormulaEditor({
  id,
  x,
  y,
  content,
  isActive,
  onSelect,
  onUpdate,
  onDelete,
  onMove,
}: FormulaEditorProps) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragOffset = useRef({ x: 0, y: 0 });

  // Focus input when becoming active
  useEffect(() => {
    if (isActive && inputRef.current) {
      inputRef.current.focus();
      // Place cursor at end
      const len = inputRef.current.value.length;
      inputRef.current.setSelectionRange(len, len);
    }
  }, [isActive]);

  // Convert superscript notation: ^x or ^{xyz}
  const convertSuperscript = (text: string): string => {
    // Handle ^{...} notation for multi-character
    let result = text.replace(/\^{([^}]+)}/g, (_, chars) => {
      return chars.split('').map((c: string) => SUPERSCRIPT_MAP[c] || c).join('');
    });
    
    // Handle ^x notation for single character
    result = result.replace(/\^([0-9+\-=()nixya-z])/gi, (_, char) => {
      return SUPERSCRIPT_MAP[char.toLowerCase()] || SUPERSCRIPT_MAP[char] || `^${char}`;
    });
    
    return result;
  };

  // Convert subscript notation: _x or _{xyz}
  const convertSubscript = (text: string): string => {
    // Handle _{...} notation for multi-character
    let result = text.replace(/_{([^}]+)}/g, (_, chars) => {
      return chars.split('').map((c: string) => SUBSCRIPT_MAP[c] || c).join('');
    });
    
    // Handle _x notation for single character
    result = result.replace(/_([0-9+\-=()aehijklmnoprstuvx])/gi, (_, char) => {
      return SUBSCRIPT_MAP[char.toLowerCase()] || SUBSCRIPT_MAP[char] || `_${char}`;
    });
    
    return result;
  };

  // Convert symbol shortcuts
  const convertSymbols = (text: string): string => {
    let result = text;
    
    // Sort by length descending to match longer patterns first
    const sortedShortcuts = Object.entries(SYMBOL_SHORTCUTS)
      .sort((a, b) => b[0].length - a[0].length);
    
    for (const [shortcut, symbol] of sortedShortcuts) {
      // Use word boundary for text shortcuts, direct replacement for symbol shortcuts
      if (/^[a-z]+$/i.test(shortcut)) {
        // For text shortcuts, require space or end after
        const regex = new RegExp(`\\b${shortcut}(?=\\s|$)`, 'g');
        result = result.replace(regex, symbol);
      } else {
        result = result.replace(shortcut, symbol);
      }
    }
    
    return result;
  };

  // Process formula text
  const processFormula = useCallback((text: string): string => {
    let result = text;
    result = convertSuperscript(result);
    result = convertSubscript(result);
    result = convertSymbols(result);
    return result;
  }, []);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const processed = processFormula(rawValue);
    
    // Only update if processing changed something
    if (processed !== rawValue) {
      onUpdate(processed);
      // Set cursor to end after update
      setTimeout(() => {
        if (inputRef.current) {
          const len = processed.length;
          inputRef.current.setSelectionRange(len, len);
        }
      }, 0);
    } else {
      onUpdate(rawValue);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && content === '') {
      e.preventDefault();
      onDelete();
    }
    
    // Space triggers conversion
    if (e.key === ' ') {
      const processed = processFormula(content + ' ');
      if (processed !== content + ' ') {
        e.preventDefault();
        onUpdate(processed);
        setTimeout(() => {
          if (inputRef.current) {
            const len = processed.length;
            inputRef.current.setSelectionRange(len, len);
          }
        }, 0);
      }
    }
  };

  const handleDragStart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      dragOffset.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }

    const handleMouseMove = (e: MouseEvent) => {
      const parent = containerRef.current?.parentElement;
      if (!parent) return;
      
      const parentRect = parent.getBoundingClientRect();
      const newX = e.clientX - parentRect.left - dragOffset.current.x;
      const newY = e.clientY - parentRect.top - dragOffset.current.y;
      
      onMove(Math.max(0, newX), Math.max(0, newY));
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "absolute group",
        isActive && "ring-2 ring-primary ring-offset-2"
      )}
      style={{ left: x, top: y }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Drag handle */}
      <div
        className={cn(
          "absolute -left-6 top-0 h-6 w-6 flex items-center justify-center cursor-grab opacity-0 group-hover:opacity-100 transition-opacity",
          isActive && "opacity-100"
        )}
        onMouseDown={handleDragStart}
      >
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </div>

      {/* Delete button */}
      <button
        className={cn(
          "absolute -right-3 -top-3 h-6 w-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110",
          isActive && "opacity-100"
        )}
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
      >
        <X className="h-3 w-3" />
      </button>

      {/* Formula input */}
      <div className="flex items-center gap-1 px-2 py-1 bg-muted/50 border border-border rounded-md min-w-[120px]">
        <span className="text-xs text-muted-foreground font-mono">ƒ</span>
        <input
          ref={inputRef}
          type="text"
          value={content}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          className="bg-transparent outline-none font-serif text-lg min-w-[100px] flex-1"
          placeholder={t('student.freeform.formulaPlaceholder')}
          style={{ fontFamily: 'Times New Roman, serif' }}
        />
      </div>

      {/* Hint tooltip when active */}
      {isActive && (
        <div className="absolute top-full left-0 mt-1 p-2 bg-popover border border-border rounded-md shadow-lg text-xs text-muted-foreground max-w-xs z-50">
          <div className="font-medium mb-1">{t('student.freeform.formulaShortcuts')}:</div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-0.5">
            <span>x^2 → x²</span>
            <span>H_2O → H₂O</span>
            <span>sqrt → √</span>
            <span>pi → π</span>
            <span>&gt;= → ≥</span>
            <span>-&gt; → →</span>
            <span>alpha → α</span>
            <span>inf → ∞</span>
          </div>
        </div>
      )}
    </div>
  );
}
