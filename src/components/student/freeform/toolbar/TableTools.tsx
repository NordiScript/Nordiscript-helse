import React from 'react';
import { useTranslation } from 'react-i18next';
import { Palette, Plus, Minus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { TableStyleSelector } from '../TableStyleSelector';
import type { TableBlock, TableStyleType, TableColorType, TableBorderOptions } from '../types';
import { TABLE_COLORS } from '../types';

interface TableToolsProps {
  activeTable: TableBlock;
  onTableStyleChange?: (style: TableStyleType) => void;
  onTableColorChange?: (color: TableColorType) => void;
  onTableBordersChange?: (borders: TableBorderOptions) => void;
  onAddTableRow?: () => void;
  onRemoveTableRow?: () => void;
  onAddTableColumn?: () => void;
  onRemoveTableColumn?: () => void;
  onDeleteTable?: () => void;
}

export function TableTools({
  activeTable,
  onTableStyleChange,
  onTableColorChange,
  onTableBordersChange,
  onAddTableRow,
  onRemoveTableRow,
  onAddTableColumn,
  onRemoveTableColumn,
  onDeleteTable,
}: TableToolsProps) {
  const { t } = useTranslation();
  
  const tableColorConfig = TABLE_COLORS.find(c => c.value === activeTable.color) || TABLE_COLORS[0];

  return (
    <div className="flex items-center gap-1.5">
      <div className="text-xs font-medium text-muted-foreground mr-1">
        {t('student.freeform.tableTools')}
      </div>
      
      {/* Style selector */}
      <Popover>
        <PopoverTrigger asChild>
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 gap-1.5 px-2"
            title={t('student.freeform.tableStyle')}
          >
            <Palette className="h-4 w-4" />
            <span className="text-xs">{t('student.freeform.style')}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-3 bg-popover border border-border shadow-lg z-50">
          <TableStyleSelector
            style={activeTable.style}
            color={activeTable.color}
            customBorders={activeTable.customBorders}
            onStyleChange={(style) => onTableStyleChange?.(style)}
            onColorChange={(color) => onTableColorChange?.(color)}
            onBordersChange={(borders) => onTableBordersChange?.(borders)}
          />
        </PopoverContent>
      </Popover>

      {/* Quick color picker */}
      <Popover>
        <PopoverTrigger asChild>
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 w-8 p-0"
            title={t('student.freeform.tableColor')}
          >
            <div 
              className="w-5 h-5 rounded-full border-2 border-muted"
              style={{ backgroundColor: tableColorConfig.header }}
            />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-3 bg-popover border border-border shadow-lg z-50">
          <div className="text-xs font-medium text-muted-foreground mb-2">
            {t('student.freeform.tableColor')}
          </div>
          <div className="flex gap-1.5 flex-wrap max-w-48">
            {TABLE_COLORS.map((c) => (
              <button
                key={c.value}
                onClick={() => onTableColorChange?.(c.value)}
                className={cn(
                  "w-6 h-6 rounded-full border-2 transition-transform hover:scale-110",
                  activeTable.color === c.value
                    ? "border-foreground ring-2 ring-primary/30"
                    : "border-transparent"
                )}
                style={{ backgroundColor: c.header }}
                title={t(`student.freeform.tableColors.${c.value}`)}
              />
            ))}
          </div>
        </PopoverContent>
      </Popover>

      <div className="w-px h-6 bg-border mx-1" />

      {/* Row controls */}
      <span className="text-xs text-muted-foreground">{t('student.freeform.rows')}:</span>
      <Button
        variant="ghost"
        size="sm"
        className="h-7 w-7 p-0"
        onClick={onAddTableRow}
        title={t('student.freeform.addRow')}
      >
        <Plus className="h-3.5 w-3.5" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="h-7 w-7 p-0"
        onClick={onRemoveTableRow}
        disabled={activeTable.rows <= 1}
        title={t('student.freeform.removeRow')}
      >
        <Minus className="h-3.5 w-3.5" />
      </Button>

      <div className="w-px h-6 bg-border mx-1" />

      {/* Column controls */}
      <span className="text-xs text-muted-foreground">{t('student.freeform.columns')}:</span>
      <Button
        variant="ghost"
        size="sm"
        className="h-7 w-7 p-0"
        onClick={onAddTableColumn}
        title={t('student.freeform.addColumn')}
      >
        <Plus className="h-3.5 w-3.5" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="h-7 w-7 p-0"
        onClick={onRemoveTableColumn}
        disabled={activeTable.cols <= 1}
        title={t('student.freeform.removeColumn')}
      >
        <Minus className="h-3.5 w-3.5" />
      </Button>

      <div className="w-px h-6 bg-border mx-1" />

      {/* Delete table */}
      <Button
        variant="ghost"
        size="sm"
        className="h-8 gap-1.5 text-xs text-destructive hover:text-destructive"
        onClick={onDeleteTable}
      >
        <Trash2 className="h-4 w-4" />
        {t('student.freeform.deleteTable')}
      </Button>
    </div>
  );
}
