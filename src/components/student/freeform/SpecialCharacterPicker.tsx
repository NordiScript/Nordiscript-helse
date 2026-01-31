import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

interface SpecialCharacterPickerProps {
  onSelect: (char: string) => void;
}

// Category keys match i18n keys: student.freeform.characterCategories.[key]
const CHARACTER_CATEGORIES = {
  math: {
    chars: [
      '±', '×', '÷', '≠', '≈', '≤', '≥', '∞', '√', '∑',
      '∏', '∫', '∂', '∆', 'π', '∈', '∉', '⊂', '⊃', '∪',
      '∩', '°', '‰', '¼', '½', '¾', '⅓', '⅔', '¹', '²',
      '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹', '⁰', '₀', '₁',
      '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉',
    ],
  },
  greek: {
    chars: [
      'α', 'β', 'γ', 'δ', 'ε', 'ζ', 'η', 'θ', 'ι', 'κ',
      'λ', 'μ', 'ν', 'ξ', 'ο', 'π', 'ρ', 'σ', 'τ', 'υ',
      'φ', 'χ', 'ψ', 'ω', 'Α', 'Β', 'Γ', 'Δ', 'Ε', 'Ζ',
      'Η', 'Θ', 'Ι', 'Κ', 'Λ', 'Μ', 'Ν', 'Ξ', 'Ο', 'Π',
      'Ρ', 'Σ', 'Τ', 'Υ', 'Φ', 'Χ', 'Ψ', 'Ω',
    ],
  },
  arrows: {
    chars: [
      '→', '←', '↑', '↓', '↔', '↕', '⇒', '⇐', '⇑', '⇓',
      '⇔', '↗', '↘', '↙', '↖', '➔', '➜', '➡', '⬅', '⬆',
      '⬇', '⟵', '⟶', '⟷', '↩', '↪', '⤴', '⤵',
    ],
  },
  currency: {
    chars: [
      '€', '£', '¥', '₹', '₽', '₿', '¢', '₩', '₪', '₫',
      '₭', '₮', '₱', '₲', '₴', '₵', '₸', '₺', '₼', '₾',
    ],
  },
  punctuation: {
    chars: [
      '–', '—', '…', '•', '·', '§', '¶', '†', '‡', '©',
      '®', '™', '«', '»', '‹', '›', '\u201C', '\u201D', '\u2018', '\u2019',
      '\u201E', '\u201A', '¿', '¡', '‽', '※',
    ],
  },
  symbols: {
    chars: [
      '★', '☆', '♠', '♣', '♥', '♦', '♪', '♫', '☀', '☁',
      '☂', '☃', '☎', '✓', '✗', '✔', '✘', '✕', '✖', '✚',
      '♀', '♂', '⚥', '☮', '☯', '⚛', '☢', '☣', '⚠', '⚡',
      '❤', '⭐', '🔔', '📌', '📎', '✏', '📝', '📚',
    ],
  },
};

type CategoryKey = keyof typeof CHARACTER_CATEGORIES;

export function SpecialCharacterPicker({ onSelect }: SpecialCharacterPickerProps) {
  const { t } = useTranslation();
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('math');

  return (
    <div className="w-80">
      <div className="text-sm font-medium mb-2">
        {t('student.freeform.specialCharacters')}
      </div>
      
      <Tabs value={activeCategory} onValueChange={(v) => setActiveCategory(v as CategoryKey)}>
        <TabsList className="w-full flex-wrap h-auto gap-1 mb-2">
          {(Object.keys(CHARACTER_CATEGORIES) as CategoryKey[]).map((key) => (
            <TabsTrigger
              key={key}
              value={key}
              className="text-xs px-2 py-1"
            >
              {t(`student.freeform.characterCategories.${key}`)}
            </TabsTrigger>
          ))}
        </TabsList>

        {(Object.entries(CHARACTER_CATEGORIES) as [CategoryKey, { chars: string[] }][]).map(([key, { chars }]) => (
          <TabsContent key={key} value={key} className="mt-0">
            <div className="grid grid-cols-8 gap-1 max-h-48 overflow-y-auto p-1">
              {chars.map((char) => (
                <button
                  key={char}
                  onClick={() => onSelect(char)}
                  className={cn(
                    "w-8 h-8 flex items-center justify-center text-lg",
                    "rounded border border-border hover:bg-muted hover:border-primary",
                    "transition-colors cursor-pointer"
                  )}
                  title={t('student.freeform.insertCharacter', { char })}
                >
                  {char}
                </button>
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
