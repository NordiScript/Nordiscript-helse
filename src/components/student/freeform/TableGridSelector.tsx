import React, { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

interface TableGridSelectorProps {
  onSelect: (rows: number, cols: number) => void;
  maxRows?: number;
  maxCols?: number;
}

export function TableGridSelector({
  onSelect,
  maxRows = 8,
  maxCols = 8,
}: TableGridSelectorProps) {
  const { t } = useTranslation();
  const [hoveredCell, setHoveredCell] = useState<{ row: number; col: number } | null>(null);

  const handleMouseEnter = useCallback((row: number, col: number) => {
    setHoveredCell({ row, col });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setHoveredCell(null);
  }, []);

  const handleClick = useCallback((row: number, col: number) => {
    onSelect(row + 1, col + 1);
  }, [onSelect]);

  return (
    <div className="p-2">
      <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${maxCols}, 1fr)` }}>
        {Array.from({ length: maxRows }).map((_, rowIndex) =>
          Array.from({ length: maxCols }).map((_, colIndex) => {
            const isHighlighted =
              hoveredCell !== null &&
              rowIndex <= hoveredCell.row &&
              colIndex <= hoveredCell.col;

            return (
              <button
                key={`${rowIndex}-${colIndex}`}
                className={cn(
                  "w-5 h-5 border rounded-sm transition-colors",
                  isHighlighted
                    ? "bg-primary/30 border-primary"
                    : "bg-muted/30 border-border hover:border-muted-foreground"
                )}
                onMouseEnter={() => handleMouseEnter(rowIndex, colIndex)}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleClick(rowIndex, colIndex)}
              />
            );
          })
        )}
      </div>
      <div className="mt-2 text-center text-xs text-muted-foreground">
        {hoveredCell
          ? `${hoveredCell.row + 1} × ${hoveredCell.col + 1}`
          : t('student.freeform.selectTableSize')}
      </div>
    </div>
  );
}
