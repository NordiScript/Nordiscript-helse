import React from 'react';
import { useTranslation } from 'react-i18next';
import { Type, Pencil, Table, ChevronDown, ChevronUp, ZoomIn, ZoomOut } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { TextTools } from './toolbar/TextTools';
import { InsertTools } from './toolbar/InsertTools';
import { DrawTools } from './toolbar/DrawTools';
import { TableTools } from './toolbar/TableTools';
import { usePersona } from '@/contexts/PersonaContext';
import { cn } from '@/lib/utils';
import type { ToolMode, ToolbarTab, TextStyleOptions, TableBlock, TableStyleType, TableColorType, TableBorderOptions, TextAlignment } from './types';

export type ListType = 'bullet' | 'numbered' | 'letter' | 'checkbox';

interface FreeformToolbarProps {
  activeTab: ToolbarTab;
  onTabChange: (tab: ToolbarTab) => void;
  toolMode: ToolMode;
  onToolModeChange: (mode: ToolMode) => void;
  textStyle: TextStyleOptions;
  onTextStyleChange: (style: Partial<TextStyleOptions>) => void;
  drawColor: string;
  onDrawColorChange: (color: string) => void;
  lineWidth: number;
  onLineWidthChange: (width: number) => void;
  onClearDrawing: () => void;
  onInsertTable: (rows: number, cols: number) => void;
  onInsertImage?: () => void;
  onInsertList?: (type: ListType) => void;
  onHighlight?: (color: string) => void;
  highlightColor?: string;
  onIndent?: () => void;
  onOutdent?: () => void;
  onSuperscript?: () => void;
  onSubscript?: () => void;
  onTextAlign?: (align: TextAlignment) => void;
  onInsertCharacter?: (char: string) => void;
  onInsertFormula?: () => void;
  // Table props
  activeTable?: TableBlock | null;
  onTableStyleChange?: (style: TableStyleType) => void;
  onTableColorChange?: (color: TableColorType) => void;
  onTableBordersChange?: (borders: TableBorderOptions) => void;
  onAddTableRow?: () => void;
  onRemoveTableRow?: () => void;
  onAddTableColumn?: () => void;
  onRemoveTableColumn?: () => void;
  onDeleteTable?: () => void;
  // Zoom props
  zoomLevel?: number;
  minZoom?: number;
  maxZoom?: number;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onZoomReset?: () => void;
}

export function FreeformToolbar({
  activeTab,
  onTabChange,
  toolMode,
  onToolModeChange,
  textStyle,
  onTextStyleChange,
  drawColor,
  onDrawColorChange,
  lineWidth,
  onLineWidthChange,
  onClearDrawing,
  onInsertTable,
  onInsertList,
  onHighlight,
  highlightColor,
  onIndent,
  onOutdent,
  onSuperscript,
  onSubscript,
  onTextAlign,
  onInsertCharacter,
  onInsertFormula,
  // Table props
  activeTable,
  onTableStyleChange,
  onTableColorChange,
  onTableBordersChange,
  onAddTableRow,
  onRemoveTableRow,
  onAddTableColumn,
  onRemoveTableColumn,
  onDeleteTable,
  // Zoom props
  zoomLevel = 1,
  minZoom = 0.5,
  maxZoom = 1.5,
  onZoomIn,
  onZoomOut,
  onZoomReset,
}: FreeformToolbarProps) {
  const { t } = useTranslation();
  const { persona } = usePersona();
  const isStudent = persona === 'student';
  
  // Mobile tools toggle state
  const [isMobile, setIsMobile] = React.useState(false);
  const [toolsExpanded, setToolsExpanded] = React.useState(false);
  
  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const renderTools = () => (
    <>
      {activeTab === 'text' && (
        <TextTools
          toolMode={toolMode}
          onToolModeChange={onToolModeChange}
          textStyle={textStyle}
          onTextStyleChange={onTextStyleChange}
          onInsertList={onInsertList}
          onHighlight={onHighlight}
          highlightColor={highlightColor}
          onIndent={onIndent}
          onOutdent={onOutdent}
          onSuperscript={onSuperscript}
          onSubscript={onSubscript}
          onTextAlign={onTextAlign}
        />
      )}

      {activeTab === 'insert' && (
        <InsertTools
          onInsertTable={onInsertTable}
          onInsertCharacter={onInsertCharacter}
          onInsertFormula={onInsertFormula}
        />
      )}

      {activeTab === 'draw' && (
        <DrawTools
          toolMode={toolMode}
          onToolModeChange={onToolModeChange}
          drawColor={drawColor}
          onDrawColorChange={onDrawColorChange}
          lineWidth={lineWidth}
          onLineWidthChange={onLineWidthChange}
          onClearDrawing={onClearDrawing}
        />
      )}
    </>
  );

  return (
    <div className="flex flex-col gap-2 p-2 bg-card border-b border-border">
      {/* Row 1: Tab switcher + mobile toggle */}
      <div className="flex items-center gap-2">
        <Tabs value={activeTab} onValueChange={(v) => onTabChange(v as ToolbarTab)}>
          <TabsList className="h-9">
            <TabsTrigger 
              value="text" 
              className={cn(
                "text-xs gap-1.5 rounded-md",
                isStudent && "data-[state=inactive]:bg-white data-[state=inactive]:text-[#1A3D2E] data-[state=inactive]:shadow-sm data-[state=active]:!bg-[hsl(168,42%,36%,0.12)] data-[state=active]:!border data-[state=active]:!border-[hsl(168,42%,36%,0.25)] data-[state=active]:text-[#1A3D2E]"
              )}
            >
              <Type className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{t('student.freeform.textTab')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="insert" 
              className={cn(
                "text-xs gap-1.5 rounded-md",
                isStudent && "data-[state=inactive]:bg-white data-[state=inactive]:text-[#1A3D2E] data-[state=inactive]:shadow-sm data-[state=active]:!bg-[hsl(168,42%,36%,0.12)] data-[state=active]:!border data-[state=active]:!border-[hsl(168,42%,36%,0.25)] data-[state=active]:text-[#1A3D2E]"
              )}
            >
              <Table className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{t('student.freeform.insertTab')}</span>
            </TabsTrigger>
            <TabsTrigger 
              value="draw" 
              className={cn(
                "text-xs gap-1.5 rounded-md",
                isStudent && "data-[state=inactive]:bg-white data-[state=inactive]:text-[#1A3D2E] data-[state=inactive]:shadow-sm data-[state=active]:!bg-[hsl(168,42%,36%,0.12)] data-[state=active]:!border data-[state=active]:!border-[hsl(168,42%,36%,0.25)] data-[state=active]:text-[#1A3D2E]"
              )}
            >
              <Pencil className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{t('student.freeform.drawTab')}</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Zoom controls */}
        {onZoomIn && onZoomOut && onZoomReset && (
          <div className="flex items-center gap-0.5 bg-muted/50 rounded-lg px-1 ml-auto">
            <button
              onClick={onZoomOut}
              disabled={zoomLevel <= minZoom}
              className="h-7 w-7 flex items-center justify-center rounded hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              title={t('student.freeform.zoomOut')}
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={onZoomReset}
              className="h-7 px-1.5 text-xs font-medium hover:bg-muted rounded transition-colors min-w-[42px]"
              title={t('student.freeform.resetZoom')}
            >
              {Math.round(zoomLevel * 100)}%
            </button>
            <button
              onClick={onZoomIn}
              disabled={zoomLevel >= maxZoom}
              className="h-7 w-7 flex items-center justify-center rounded hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              title={t('student.freeform.zoomIn')}
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Mobile toggle button */}
        {isMobile && (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2"
            onClick={() => setToolsExpanded(!toolsExpanded)}
          >
            {toolsExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>
        )}

        {/* Table tools - shown when a table is active */}
        {activeTable && (
          <>
            <div className="w-px h-6 bg-border mx-1" />
            <TableTools
              activeTable={activeTable}
              onTableStyleChange={onTableStyleChange}
              onTableColorChange={onTableColorChange}
              onTableBordersChange={onTableBordersChange}
              onAddTableRow={onAddTableRow}
              onRemoveTableRow={onRemoveTableRow}
              onAddTableColumn={onAddTableColumn}
              onRemoveTableColumn={onRemoveTableColumn}
              onDeleteTable={onDeleteTable}
            />
          </>
        )}
      </div>

      {/* Row 2: Context-specific tools */}
      {isMobile ? (
        toolsExpanded && renderTools()
      ) : (
        renderTools()
      )}
    </div>
  );
}
