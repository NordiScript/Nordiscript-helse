import React from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { 
  TABLE_STYLES, 
  TABLE_COLORS, 
  DEFAULT_TABLE_BORDERS,
  type TableStyleType, 
  type TableColorType,
  type TableBorderOptions 
} from './types';

interface TableStyleSelectorProps {
  style: TableStyleType;
  color: TableColorType;
  customBorders?: TableBorderOptions;
  onStyleChange: (style: TableStyleType) => void;
  onColorChange: (color: TableColorType) => void;
  onBordersChange: (borders: TableBorderOptions) => void;
}

export function TableStyleSelector({
  style,
  color,
  customBorders,
  onStyleChange,
  onColorChange,
  onBordersChange,
}: TableStyleSelectorProps) {
  const { t } = useTranslation();
  const borders = customBorders || DEFAULT_TABLE_BORDERS;

  // Mini preview of each style
  const renderStylePreview = (styleType: TableStyleType) => {
    const previewColor = TABLE_COLORS.find(c => c.value === color) || TABLE_COLORS[0];
    
    const baseClasses = "w-full h-full";
    
    switch (styleType) {
      case 'simple':
        return (
          <div className={baseClasses}>
            <div className="h-2 mb-0.5" style={{ backgroundColor: previewColor.header }} />
            <div className="h-1.5 mb-0.5 bg-white border-b" style={{ borderColor: previewColor.border }} />
            <div className="h-1.5 mb-0.5 bg-white border-b" style={{ borderColor: previewColor.border }} />
            <div className="h-1.5 bg-white" />
          </div>
        );
      case 'striped':
        return (
          <div className={baseClasses}>
            <div className="h-2 mb-0.5" style={{ backgroundColor: previewColor.header }} />
            <div className="h-1.5 mb-0.5" style={{ backgroundColor: previewColor.stripe }} />
            <div className="h-1.5 mb-0.5 bg-white" />
            <div className="h-1.5" style={{ backgroundColor: previewColor.stripe }} />
          </div>
        );
      case 'bordered':
        return (
          <div className={cn(baseClasses, "grid grid-cols-3 gap-px p-px")} style={{ backgroundColor: previewColor.border }}>
            <div style={{ backgroundColor: previewColor.header }} />
            <div style={{ backgroundColor: previewColor.header }} />
            <div style={{ backgroundColor: previewColor.header }} />
            <div className="bg-white" />
            <div className="bg-white" />
            <div className="bg-white" />
            <div className="bg-white" />
            <div className="bg-white" />
            <div className="bg-white" />
          </div>
        );
      case 'header-accent':
        return (
          <div className={baseClasses}>
            <div className="h-2.5 mb-0.5 rounded-t-sm" style={{ backgroundColor: previewColor.header }} />
            <div className="h-1.5 mb-0.5" style={{ backgroundColor: previewColor.bg }} />
            <div className="h-1.5 mb-0.5" style={{ backgroundColor: previewColor.bg }} />
            <div className="h-1.5 rounded-b-sm" style={{ backgroundColor: previewColor.bg }} />
          </div>
        );
      case 'minimal':
        return (
          <div className={baseClasses}>
            <div className="h-2 border-b-2 mb-0.5" style={{ borderColor: previewColor.header }} />
            <div className="h-1.5 mb-0.5" />
            <div className="h-1.5 mb-0.5 border-b" style={{ borderColor: previewColor.border + '40' }} />
            <div className="h-1.5 border-b-2" style={{ borderColor: previewColor.header }} />
          </div>
        );
      default:
        return null;
    }
  };

  const toggleOuterBorder = (side: 'top' | 'bottom' | 'left' | 'right') => {
    onBordersChange({
      ...borders,
      outer: { ...borders.outer, [side]: !borders.outer[side] },
    });
  };

  const toggleInnerBorder = (type: 'horizontal' | 'vertical') => {
    onBordersChange({
      ...borders,
      inner: { ...borders.inner, [type]: !borders.inner[type] },
    });
  };

  const currentColor = TABLE_COLORS.find(c => c.value === color) || TABLE_COLORS[0];

  return (
    <div className="space-y-3">
      {/* Style options */}
      <div>
        <div className="text-xs font-medium text-muted-foreground mb-2">
          {t('student.freeform.tableStyle')}
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {TABLE_STYLES.map((s) => (
            <button
              key={s.value}
              onClick={() => onStyleChange(s.value)}
                className={cn(
                  "w-10 h-8 rounded border-2 overflow-hidden transition-all",
                  style === s.value
                    ? "border-primary ring-2 ring-primary/20"
                    : "border-border hover:border-muted-foreground"
                )}
                title={t(`student.freeform.tableStyles.${s.value}`)}
              >
              {renderStylePreview(s.value)}
            </button>
          ))}
        </div>
      </div>

      {/* Color options */}
      <div>
        <div className="text-xs font-medium text-muted-foreground mb-2">
          {t('student.freeform.tableColor')}
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {TABLE_COLORS.map((c) => (
            <button
              key={c.value}
              onClick={() => onColorChange(c.value)}
              className={cn(
                "w-6 h-6 rounded-full border-2 transition-transform hover:scale-110",
                color === c.value
                  ? "border-foreground ring-2 ring-primary/30"
                  : "border-transparent"
              )}
                style={{ backgroundColor: c.header }}
                title={t(`student.freeform.tableColors.${c.value}`)}
              />
          ))}
        </div>
      </div>

      {/* Custom border options */}
      <div>
        <div className="text-xs font-medium text-muted-foreground mb-2">
          {t('student.freeform.tableBorders')}
        </div>
        <div className="flex items-center gap-3">
          {/* Visual border selector */}
          <div className="relative w-14 h-14 flex items-center justify-center">
            {/* Center cell representation */}
            <div 
              className="w-8 h-8 bg-muted/50"
              style={{
                borderTop: borders.inner.horizontal ? `2px solid ${currentColor.border}` : '2px solid transparent',
                borderBottom: borders.inner.horizontal ? `2px solid ${currentColor.border}` : '2px solid transparent',
                borderLeft: borders.inner.vertical ? `2px solid ${currentColor.border}` : '2px solid transparent',
                borderRight: borders.inner.vertical ? `2px solid ${currentColor.border}` : '2px solid transparent',
              }}
            />
            
            {/* Top border button */}
            <button
              onClick={() => toggleOuterBorder('top')}
              className={cn(
                "absolute top-0 left-1/2 -translate-x-1/2 w-10 h-2 rounded-t transition-colors",
                borders.outer.top ? "bg-primary" : "bg-muted hover:bg-muted-foreground/30"
              )}
              style={{ backgroundColor: borders.outer.top ? currentColor.border : undefined }}
              title={t('student.freeform.borderTop')}
            />
            
            {/* Bottom border button */}
            <button
              onClick={() => toggleOuterBorder('bottom')}
              className={cn(
                "absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-2 rounded-b transition-colors",
                borders.outer.bottom ? "bg-primary" : "bg-muted hover:bg-muted-foreground/30"
              )}
              style={{ backgroundColor: borders.outer.bottom ? currentColor.border : undefined }}
              title={t('student.freeform.borderBottom')}
            />
            
            {/* Left border button */}
            <button
              onClick={() => toggleOuterBorder('left')}
              className={cn(
                "absolute left-0 top-1/2 -translate-y-1/2 w-2 h-10 rounded-l transition-colors",
                borders.outer.left ? "bg-primary" : "bg-muted hover:bg-muted-foreground/30"
              )}
              style={{ backgroundColor: borders.outer.left ? currentColor.border : undefined }}
              title={t('student.freeform.borderLeft')}
            />
            
            {/* Right border button */}
            <button
              onClick={() => toggleOuterBorder('right')}
              className={cn(
                "absolute right-0 top-1/2 -translate-y-1/2 w-2 h-10 rounded-r transition-colors",
                borders.outer.right ? "bg-primary" : "bg-muted hover:bg-muted-foreground/30"
              )}
              style={{ backgroundColor: borders.outer.right ? currentColor.border : undefined }}
              title={t('student.freeform.borderRight')}
            />
          </div>

          {/* Inner border toggles */}
          <div className="flex flex-col gap-1.5">
            <button
              onClick={() => toggleInnerBorder('horizontal')}
              className={cn(
                "flex items-center gap-2 px-2 py-1 rounded text-xs transition-colors",
                borders.inner.horizontal 
                  ? "bg-primary/10 text-primary" 
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              )}
            >
              <div className="w-4 flex flex-col gap-0.5">
                <div className="h-px" style={{ backgroundColor: currentColor.border }} />
                <div className="h-px" style={{ backgroundColor: currentColor.border }} />
                <div className="h-px" style={{ backgroundColor: currentColor.border }} />
              </div>
              {t('student.freeform.innerHorizontal')}
            </button>
            <button
              onClick={() => toggleInnerBorder('vertical')}
              className={cn(
                "flex items-center gap-2 px-2 py-1 rounded text-xs transition-colors",
                borders.inner.vertical 
                  ? "bg-primary/10 text-primary" 
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              )}
            >
              <div className="w-4 h-3 flex gap-0.5">
                <div className="w-px h-full" style={{ backgroundColor: currentColor.border }} />
                <div className="w-px h-full" style={{ backgroundColor: currentColor.border }} />
                <div className="w-px h-full" style={{ backgroundColor: currentColor.border }} />
              </div>
              {t('student.freeform.innerVertical')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
