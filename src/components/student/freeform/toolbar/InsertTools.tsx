import React from 'react';
import { useTranslation } from 'react-i18next';
import { Table, Hash, FunctionSquare, Image } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { TableGridSelector } from '../TableGridSelector';
import { SpecialCharacterPicker } from '../SpecialCharacterPicker';

interface InsertToolsProps {
  onInsertTable: (rows: number, cols: number) => void;
  onInsertCharacter?: (char: string) => void;
  onInsertFormula?: () => void;
}

export function InsertTools({
  onInsertTable,
  onInsertCharacter,
  onInsertFormula,
}: InsertToolsProps) {
  const { t } = useTranslation();

  return (
    <div className="flex items-center gap-1.5">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs">
            <Table className="h-4 w-4" />
            {t('student.freeform.insertTable')}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 bg-popover border border-border shadow-md z-50">
          <TableGridSelector
            onSelect={(rows, cols) => {
              onInsertTable(rows, cols);
            }}
          />
        </PopoverContent>
      </Popover>

      {/* Special characters */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs">
            <Hash className="h-4 w-4" />
            {t('student.freeform.specialCharacters')}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-3 bg-popover border border-border shadow-md z-50">
          <SpecialCharacterPicker onSelect={(char) => onInsertCharacter?.(char)} />
        </PopoverContent>
      </Popover>

      {/* Formula */}
      <Button 
        variant="ghost" 
        size="sm" 
        className="h-8 gap-1.5 text-xs"
        onClick={onInsertFormula}
      >
        <FunctionSquare className="h-4 w-4" />
        {t('student.freeform.insertFormula')}
      </Button>

      <div className="w-px h-6 bg-border mx-1" />

      <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs" disabled>
        <Image className="h-4 w-4" />
        {t('student.freeform.insertImage')}
      </Button>
      <span className="text-xs text-muted-foreground ml-2">
        {t('student.freeform.imageComingSoon')}
      </span>
    </div>
  );
}
