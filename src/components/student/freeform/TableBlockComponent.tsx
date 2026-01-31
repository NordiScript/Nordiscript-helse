import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Trash2, GripVertical, Plus, Minus, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { TableStyleSelector } from './TableStyleSelector';
import { TableCellEditor, applyTextFormat } from './TableCellEditor';
import { TABLE_COLORS, DEFAULT_TABLE_BORDERS, type TableBlock, type TableBorderOptions, type TextStyleOptions } from './types';

// Store refs for all cells to enable Tab navigation
type CellRefs = Map<string, HTMLDivElement>;

interface TableBlockComponentProps {
  block: TableBlock;
  isActive: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<TableBlock>) => void;
  onDelete: () => void;
  onMove: (x: number, y: number) => void;
  onCellFocus?: (tableId: string, rowIndex: number, colIndex: number) => void;
  textStyle?: TextStyleOptions;
}

export function TableBlockComponent({
  block,
  isActive,
  onSelect,
  onUpdate,
  onDelete,
  onMove,
  onCellFocus,
  textStyle,
}: TableBlockComponentProps) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const cellRefs = useRef<CellRefs>(new Map());
  const [activeCellKey, setActiveCellKey] = useState<string | null>(null);
  const prevTextStyleRef = useRef<TextStyleOptions | undefined>(textStyle);

  // Handle dragging
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.table-cell-content')) return;
    
    e.preventDefault();
    e.stopPropagation();
    onSelect();
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - block.x,
      y: e.clientY - block.y,
    });
  }, [block.x, block.y, onSelect]);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const newX = Math.max(0, e.clientX - dragOffset.x);
      const newY = Math.max(0, e.clientY - dragOffset.y);
      onMove(newX, newY);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset, onMove]);

  // Handle cell content change
  const handleCellChange = useCallback((rowIndex: number, colIndex: number, value: string) => {
    const newData = block.data.map((row, rIdx) =>
      rIdx === rowIndex
        ? row.map((cell, cIdx) => (cIdx === colIndex ? value : cell))
        : row
    );
    onUpdate({ data: newData });
  }, [block.data, onUpdate]);

  // Add row
  const addRow = useCallback(() => {
    const newRow = Array(block.cols).fill('');
    onUpdate({
      data: [...block.data, newRow],
      rows: block.rows + 1,
    });
  }, [block.cols, block.data, block.rows, onUpdate]);

  // Remove row
  const removeRow = useCallback(() => {
    if (block.rows <= 1) return;
    onUpdate({
      data: block.data.slice(0, -1),
      rows: block.rows - 1,
    });
  }, [block.data, block.rows, onUpdate]);

  // Add column
  const addColumn = useCallback(() => {
    const newData = block.data.map(row => [...row, '']);
    onUpdate({
      data: newData,
      cols: block.cols + 1,
    });
  }, [block.cols, block.data, onUpdate]);

  // Remove column
  const removeColumn = useCallback(() => {
    if (block.cols <= 1) return;
    const newData = block.data.map(row => row.slice(0, -1));
    onUpdate({
      data: newData,
      cols: block.cols - 1,
    });
  }, [block.cols, block.data, onUpdate]);

  // Handle Tab key navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent, rowIndex: number, colIndex: number) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      
      let nextRow = rowIndex;
      let nextCol = colIndex + 1;
      
      // If we're at the end of a row, move to next row
      if (nextCol >= block.cols) {
        nextCol = 0;
        nextRow = rowIndex + 1;
      }
      
      // If we're at the last cell, add a new row
      if (nextRow >= block.rows) {
        const newRow = Array(block.cols).fill('');
        onUpdate({
          data: [...block.data, newRow],
          rows: block.rows + 1,
        });
        // Focus will happen after re-render via useEffect
        setTimeout(() => {
          const key = `${nextRow}-0`;
          cellRefs.current.get(key)?.focus();
        }, 0);
        return;
      }
      
      // Focus the next cell
      const key = `${nextRow}-${nextCol}`;
      const cell = cellRefs.current.get(key);
      if (cell) {
        cell.focus();
        setActiveCellKey(key);
      }
    }
  }, [block.cols, block.rows, block.data, onUpdate]);

  // Register cell ref
  const setCellRef = useCallback((rowIndex: number, colIndex: number, el: HTMLDivElement | null) => {
    const key = `${rowIndex}-${colIndex}`;
    if (el) {
      cellRefs.current.set(key, el);
    } else {
      cellRefs.current.delete(key);
    }
  }, []);

  // Handle cell focus
  const handleCellFocus = useCallback((rowIndex: number, colIndex: number) => {
    const key = `${rowIndex}-${colIndex}`;
    setActiveCellKey(key);
    onCellFocus?.(block.id, rowIndex, colIndex);
  }, [block.id, onCellFocus]);

  // Apply text style changes to selected text in active cell
  useEffect(() => {
    if (!isActive || !activeCellKey || !textStyle) return;
    
    const prevStyle = prevTextStyleRef.current;
    if (!prevStyle) {
      prevTextStyleRef.current = textStyle;
      return;
    }
    
    // Detect what changed and apply it
    if (textStyle.isBold !== prevStyle.isBold) {
      applyTextFormat('bold');
    }
    if (textStyle.isItalic !== prevStyle.isItalic) {
      applyTextFormat('italic');
    }
    if (textStyle.isUnderline !== prevStyle.isUnderline) {
      applyTextFormat('underline');
    }
    if (textStyle.fontFamily !== prevStyle.fontFamily) {
      applyTextFormat('fontName', textStyle.fontFamily);
    }
    if (textStyle.fontSize !== prevStyle.fontSize) {
      applyTextFormat('fontSize', String(textStyle.fontSize));
    }
    if (textStyle.color !== prevStyle.color) {
      applyTextFormat('foreColor', textStyle.color);
    }
    
    prevTextStyleRef.current = textStyle;
    
    // Update cell content after formatting
    const activeCell = cellRefs.current.get(activeCellKey);
    if (activeCell) {
      const [rowStr, colStr] = activeCellKey.split('-');
      const rowIndex = parseInt(rowStr, 10);
      const colIndex = parseInt(colStr, 10);
      handleCellChange(rowIndex, colIndex, activeCell.innerHTML);
    }
  }, [textStyle, isActive, activeCellKey, handleCellChange]);

  // Get current color config
  const colorConfig = useMemo(() => {
    return TABLE_COLORS.find(c => c.value === block.color) || TABLE_COLORS[0];
  }, [block.color]);

  // Get border config
  const borders: TableBorderOptions = block.customBorders || DEFAULT_TABLE_BORDERS;

  // Get cell styles based on table style, position, and custom borders
  const getCellStyle = useCallback((rowIndex: number, colIndex: number): React.CSSProperties => {
    const isHeader = rowIndex === 0;
    const isEvenRow = rowIndex % 2 === 0;
    const isFirstRow = rowIndex === 0;
    const isLastRow = rowIndex === block.rows - 1;
    const isFirstCol = colIndex === 0;
    const isLastCol = colIndex === block.cols - 1;

    // Base style from template
    let baseStyle: React.CSSProperties = {};
    
    switch (block.style) {
      case 'simple':
        baseStyle = {
          backgroundColor: isHeader ? colorConfig.header : 'transparent',
          color: isHeader ? '#ffffff' : 'inherit',
        };
        break;
      case 'striped':
        baseStyle = {
          backgroundColor: isHeader ? colorConfig.header : (isEvenRow ? colorConfig.stripe : 'transparent'),
          color: isHeader ? '#ffffff' : colorConfig.text,
        };
        break;
      case 'bordered':
        baseStyle = {
          backgroundColor: isHeader ? colorConfig.header : 'transparent',
          color: isHeader ? '#ffffff' : 'inherit',
        };
        break;
      case 'header-accent':
        baseStyle = {
          backgroundColor: isHeader ? colorConfig.header : colorConfig.bg,
          color: isHeader ? '#ffffff' : colorConfig.text,
        };
        break;
      case 'minimal':
        baseStyle = {
          backgroundColor: 'transparent',
          color: 'inherit',
          fontWeight: isHeader ? 600 : 400,
        };
        break;
    }

    // Apply custom border settings
    const borderWidth = '1px';
    const borderColor = colorConfig.border;
    const borderStyle = `${borderWidth} solid ${borderColor}`;
    const noBorder = 'none';

    return {
      ...baseStyle,
      borderTop: (isFirstRow && borders.outer.top) ? borderStyle : 
                 (!isFirstRow && borders.inner.horizontal) ? borderStyle : noBorder,
      borderBottom: (isLastRow && borders.outer.bottom) ? borderStyle : noBorder,
      borderLeft: (isFirstCol && borders.outer.left) ? borderStyle : 
                  (!isFirstCol && borders.inner.vertical) ? borderStyle : noBorder,
      borderRight: (isLastCol && borders.outer.right) ? borderStyle : noBorder,
    };
  }, [block.style, block.rows, block.cols, colorConfig, borders]);

  // Get table container styles
  const getTableContainerStyle = useCallback((): React.CSSProperties => {
    // Container doesn't need borders since cells handle them
    switch (block.style) {
      case 'header-accent':
        return { borderRadius: '6px', overflow: 'hidden' };
      default:
        return {};
    }
  }, [block.style]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "absolute group",
        isDragging && "cursor-grabbing"
      )}
      style={{
        left: block.x,
        top: block.y,
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Drag handle */}
      <div
        className={cn(
          "absolute -left-6 top-0 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab",
          isActive && "opacity-100"
        )}
        onMouseDown={handleMouseDown}
      >
        <GripVertical className="h-5 w-5 text-muted-foreground" />
      </div>

      {/* Table */}
      <div
        className={cn(
          "overflow-hidden bg-card shadow-sm",
          isActive && "ring-2 ring-primary",
          block.style !== 'minimal' && "rounded-md"
        )}
        style={getTableContainerStyle()}
      >
        <table className="border-collapse w-full">
          <tbody>
            {block.data.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, colIndex) => (
                  <td
                    key={colIndex}
                    className="p-0"
                    style={getCellStyle(rowIndex, colIndex)}
                  >
                    <TableCellEditor
                      value={cell}
                      onChange={(value) => handleCellChange(rowIndex, colIndex, value)}
                      onKeyDown={(e) => handleKeyDown(e, rowIndex, colIndex)}
                      onFocus={() => handleCellFocus(rowIndex, colIndex)}
                      style={{ color: 'inherit' }}
                      isActive={isActive && activeCellKey === `${rowIndex}-${colIndex}`}
                      cellRef={(el) => setCellRef(rowIndex, colIndex, el)}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Controls (visible when active) */}
      {isActive && (
        <div className="absolute -top-8 left-0 flex items-center gap-1 bg-popover border border-border rounded-md p-1 shadow-md">
          {/* Style selector */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                title={t('student.freeform.tableStyle')}
              >
                <Palette className="h-3 w-3" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-3 bg-popover border border-border shadow-lg z-50">
              <TableStyleSelector
                style={block.style}
                color={block.color}
                customBorders={block.customBorders}
                onStyleChange={(style) => onUpdate({ style })}
                onColorChange={(color) => onUpdate({ color })}
                onBordersChange={(customBorders) => onUpdate({ customBorders })}
              />
            </PopoverContent>
          </Popover>

          <div className="w-px h-4 bg-border mx-1" />

          {/* Row controls */}
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            onClick={addRow}
            title={t('student.freeform.addRow')}
          >
            <Plus className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            onClick={removeRow}
            disabled={block.rows <= 1}
            title={t('student.freeform.removeRow')}
          >
            <Minus className="h-3 w-3" />
          </Button>

          <div className="w-px h-4 bg-border mx-1" />

          {/* Column controls */}
          <span className="text-xs text-muted-foreground px-1">{t('student.freeform.columns')}:</span>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            onClick={addColumn}
            title={t('student.freeform.addColumn')}
          >
            <Plus className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            onClick={removeColumn}
            disabled={block.cols <= 1}
            title={t('student.freeform.removeColumn')}
          >
            <Minus className="h-3 w-3" />
          </Button>

          <div className="w-px h-4 bg-border mx-1" />

          {/* Delete */}
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 text-destructive hover:text-destructive"
            onClick={onDelete}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      )}
    </div>
  );
}
