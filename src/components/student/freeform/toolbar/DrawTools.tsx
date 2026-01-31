import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pencil, Eraser, Palette, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import type { ToolMode } from '../types';
import { LINE_WIDTHS } from '../types';
import { DRAWING_COLORS } from '../editorColors';

interface DrawToolsProps {
  toolMode: ToolMode;
  onToolModeChange: (mode: ToolMode) => void;
  drawColor: string;
  onDrawColorChange: (color: string) => void;
  lineWidth: number;
  onLineWidthChange: (width: number) => void;
  onClearDrawing: () => void;
}

export function DrawTools({
  toolMode,
  onToolModeChange,
  drawColor,
  onDrawColorChange,
  lineWidth,
  onLineWidthChange,
  onClearDrawing,
}: DrawToolsProps) {
  const { t } = useTranslation();

  return (
    <div className="flex items-center gap-1.5">
      {/* Tool mode buttons */}
      <Button
        variant={toolMode === 'draw' ? 'default' : 'ghost'}
        size="sm"
        className="h-8 w-8 p-0"
        onClick={() => onToolModeChange('draw')}
      >
        <Pencil className="h-4 w-4" />
      </Button>
      <Button
        variant={toolMode === 'eraser' ? 'default' : 'ghost'}
        size="sm"
        className="h-8 w-8 p-0"
        onClick={() => onToolModeChange('eraser')}
      >
        <Eraser className="h-4 w-4" />
      </Button>

      <div className="w-px h-6 bg-border mx-1" />

      {/* Drawing colors */}
      <div className="flex items-center gap-0.5">
        {DRAWING_COLORS.slice(0, 6).map((color) => (
          <button
            key={color}
            className={cn(
              "w-6 h-6 rounded-md border-2 transition-transform hover:scale-110",
              drawColor === color ? "border-primary ring-2 ring-primary/30" : "border-muted"
            )}
            style={{ backgroundColor: color }}
            onClick={() => onDrawColorChange(color)}
          />
        ))}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <Palette className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-3 bg-popover border border-border shadow-md z-50">
            <div className="text-xs text-muted-foreground mb-2">{t('student.freeform.drawingColor')}</div>
            <div className="grid grid-cols-6 gap-1.5">
              {DRAWING_COLORS.map((color) => (
                <button
                  key={color}
                  className={cn(
                    "w-6 h-6 rounded-md border-2 transition-transform hover:scale-110",
                    drawColor === color ? "border-primary ring-2 ring-primary/30" : "border-transparent"
                  )}
                  style={{ backgroundColor: color }}
                  onClick={() => onDrawColorChange(color)}
                />
              ))}
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <div className="w-px h-6 bg-border mx-1" />

      {/* Line width */}
      <div className="flex items-center gap-1">
        {LINE_WIDTHS.map((width) => (
          <button
            key={width}
            className={cn(
              "w-8 h-8 rounded-md flex items-center justify-center transition-colors",
              lineWidth === width ? "bg-primary/10" : "hover:bg-muted"
            )}
            onClick={() => onLineWidthChange(width)}
          >
            <div
              className="rounded-full bg-foreground"
              style={{ width: width, height: width }}
            />
          </button>
        ))}
      </div>

      <div className="w-px h-6 bg-border mx-1" />

      {/* Clear drawing */}
      <Button
        variant="ghost"
        size="sm"
        className="h-8 gap-1.5 text-xs text-destructive hover:text-destructive"
        onClick={onClearDrawing}
      >
        <Trash2 className="h-4 w-4" />
        {t('student.freeform.clearDrawing')}
      </Button>
    </div>
  );
}
