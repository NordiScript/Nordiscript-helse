import React, { useRef, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFreeformNote } from '@/hooks/useFreeformNote';
import { FreeformToolbar, type ListType } from './FreeformToolbar';
import { DrawingCanvas } from './DrawingCanvas';
import { TextBlockComponent, TextBlockHandle } from './TextBlockComponent';
import { TableBlockComponent } from './TableBlockComponent';
import { FormulaEditor } from './FormulaEditor';
import { useTableHandlers, useTextHandlers } from './canvas';
import type { FreeformNoteData, TextStyleOptions } from './types';

interface FreeformNoteCanvasProps {
  initialData?: FreeformNoteData;
  onChange?: (data: FreeformNoteData) => void;
  className?: string;
}

// Zoom constants
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 1.5;
const ZOOM_STEP = 0.1;

// Left margin for automatic alignment
const LEFT_MARGIN = 40;
const SNAP_THRESHOLD = 80; // Snap to margin if within this distance from left edge

export function FreeformNoteCanvas({
  initialData,
  onChange,
  className,
}: FreeformNoteCanvasProps) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const [pendingTableInsert, setPendingTableInsert] = useState<{ rows: number; cols: number } | null>(null);
  const [activeTableCell, setActiveTableCell] = useState<{ tableId: string; row: number; col: number } | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const textBlockRefs = useRef<Map<string, TextBlockHandle>>(new Map());

  const handleZoomIn = useCallback(() => {
    setZoomLevel(prev => Math.min(prev + ZOOM_STEP, MAX_ZOOM));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoomLevel(prev => Math.max(prev - ZOOM_STEP, MIN_ZOOM));
  }, []);

  const handleZoomReset = useCallback(() => {
    setZoomLevel(1);
  }, []);
  
  const {
    textBlocks,
    drawingPaths,
    tableBlocks,
    formulaBlocks,
    activeBlockId,
    toolMode,
    activeTab,
    textStyle,
    drawColor,
    lineWidth,
    setToolMode,
    setActiveTab,
    setDrawColor,
    setLineWidth,
    addTextBlock,
    updateTextBlock,
    deleteTextBlock,
    moveTextBlock,
    resizeTextBlock,
    selectBlock,
    applyStyleToActiveBlock,
    addDrawingPath,
    clearDrawing,
    addTableBlock,
    updateTableBlock,
    deleteTableBlock,
    moveTableBlock,
    addFormulaBlock,
    updateFormulaBlock,
    deleteFormulaBlock,
    moveFormulaBlock,
    getData,
    loadData,
  } = useFreeformNote({ initialData, onChange });

  // Get active table for toolbar
  const activeTable = tableBlocks.find(t => t.id === activeBlockId) || null;

  // Use extracted hooks for handlers
  const tableHandlers = useTableHandlers({
    activeBlockId,
    activeTable,
    updateTableBlock,
    deleteTableBlock,
  });

  const textHandlers = useTextHandlers({
    activeBlockId,
    textBlocks,
    updateTextBlock,
    addTextBlock,
    applyStyleToActiveBlock,
    textBlockRefs,
    containerRef,
  });

  // Load initial data when it changes
  useEffect(() => {
    if (initialData) {
      loadData(initialData);
    }
  }, [initialData, loadData]);

  // Notify parent of changes
  useEffect(() => {
    onChange?.(getData());
  }, [textBlocks, drawingPaths, tableBlocks, formulaBlocks]);

  // Switch to appropriate mode when tab changes
  useEffect(() => {
    if (activeTab === 'text') {
      setToolMode('text');
    } else if (activeTab === 'draw') {
      setToolMode('draw');
    }
  }, [activeTab, setToolMode]);

  const handleCanvasClick = useCallback((x: number, y: number) => {
    // Snap to left margin if near the left edge
    const snappedX = x < SNAP_THRESHOLD ? LEFT_MARGIN : x;
    
    if (pendingTableInsert) {
      addTableBlock(snappedX, y, pendingTableInsert.rows, pendingTableInsert.cols);
      setPendingTableInsert(null);
      return;
    }
    
    if (toolMode === 'text') {
      addTextBlock(snappedX, y);
    } else if (toolMode === 'select') {
      selectBlock(null);
    }
  }, [toolMode, addTextBlock, selectBlock, pendingTableInsert, addTableBlock]);

  const handleBackgroundClick = useCallback((e: React.MouseEvent) => {
    setActiveTableCell(null);
    
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Snap to left margin if near the left edge
    const snappedX = x < SNAP_THRESHOLD ? LEFT_MARGIN : x;
    
    if (pendingTableInsert) {
      addTableBlock(snappedX, y, pendingTableInsert.rows, pendingTableInsert.cols);
      setPendingTableInsert(null);
      return;
    }
    
    if (toolMode === 'text') {
      addTextBlock(snappedX, y);
    } else if (toolMode === 'select') {
      selectBlock(null);
    }
  }, [toolMode, addTextBlock, selectBlock, pendingTableInsert, addTableBlock]);

  const handleInsertTable = useCallback((rows: number, cols: number) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = rect.width / 2 - 100;
      const y = 100 + (tableBlocks.length * 50);
      addTableBlock(x, y, rows, cols);
    }
  }, [addTableBlock, tableBlocks.length]);

  const handleTableCellFocus = useCallback((tableId: string, rowIndex: number, colIndex: number) => {
    setActiveTableCell({ tableId, row: rowIndex, col: colIndex });
    selectBlock(tableId);
    if (activeTab !== 'text') {
      setActiveTab('text');
    }
  }, [selectBlock, activeTab, setActiveTab]);

  const handleInsertFormula = useCallback(() => {
    if (containerRef.current) {
      const x = 100;
      const y = 100 + (formulaBlocks.length * 50);
      addFormulaBlock(x, y);
    }
  }, [addFormulaBlock, formulaBlocks.length]);

  const isDrawMode = toolMode === 'draw' || toolMode === 'eraser';

  const canvasHeight = Math.max(
    800, 
    ...textBlocks.map(b => b.y + b.height + 200), 
    ...tableBlocks.map(t => t.y + (t.rows * 40) + 200)
  );

  return (
    <div className={`flex flex-col h-full bg-background ${className || ''}`}>
      <FreeformToolbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        toolMode={toolMode}
        onToolModeChange={setToolMode}
        textStyle={textStyle}
        onTextStyleChange={applyStyleToActiveBlock}
        drawColor={drawColor}
        onDrawColorChange={setDrawColor}
        lineWidth={lineWidth}
        onLineWidthChange={setLineWidth}
        onClearDrawing={clearDrawing}
        onInsertTable={handleInsertTable}
        onInsertList={textHandlers.handleInsertList}
        onHighlight={textHandlers.handleHighlight}
        onIndent={textHandlers.handleIndent}
        onOutdent={textHandlers.handleOutdent}
        onSuperscript={textHandlers.handleSuperscript}
        onSubscript={textHandlers.handleSubscript}
        onTextAlign={textHandlers.handleTextAlign}
        onInsertCharacter={textHandlers.handleInsertCharacter}
        onInsertFormula={handleInsertFormula}
        activeTable={activeTable}
        onTableStyleChange={tableHandlers.handleTableStyleChange}
        onTableColorChange={tableHandlers.handleTableColorChange}
        onTableBordersChange={tableHandlers.handleTableBordersChange}
        onAddTableRow={tableHandlers.handleAddTableRow}
        onRemoveTableRow={tableHandlers.handleRemoveTableRow}
        onAddTableColumn={tableHandlers.handleAddTableColumn}
        onRemoveTableColumn={tableHandlers.handleRemoveTableColumn}
        onDeleteTable={tableHandlers.handleDeleteTable}
        zoomLevel={zoomLevel}
        minZoom={MIN_ZOOM}
        maxZoom={MAX_ZOOM}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onZoomReset={handleZoomReset}
      />

      <div
        ref={containerRef}
        className="flex-1 relative overflow-auto bg-card"
        onClick={handleBackgroundClick}
        style={{
          minHeight: '100%',
          cursor: pendingTableInsert ? 'crosshair' : toolMode === 'text' ? 'text' : toolMode === 'select' ? 'default' : 'crosshair',
        }}
      >
        <div 
          className="relative origin-top-left transition-transform duration-150"
          style={{
            minWidth: '200%',
            minHeight: `${canvasHeight}px`,
            transform: `scale(${zoomLevel})`,
          }}
        >
          <DrawingCanvas
            paths={drawingPaths}
            isDrawing={isDrawMode}
            color={drawColor}
            lineWidth={lineWidth}
            onAddPath={addDrawingPath}
            onCanvasClick={handleCanvasClick}
            isEraserMode={toolMode === 'eraser'}
          />

          <div className="absolute inset-0 pointer-events-none">
            {tableBlocks.map((table) => (
              <div key={table.id} className="pointer-events-auto">
                <TableBlockComponent
                  block={table}
                  isActive={activeBlockId === table.id}
                  onSelect={() => selectBlock(table.id)}
                  onUpdate={(updates) => updateTableBlock(table.id, updates)}
                  onDelete={() => deleteTableBlock(table.id)}
                  onMove={(x, y) => moveTableBlock(table.id, x, y)}
                  onCellFocus={handleTableCellFocus}
                  textStyle={activeTableCell?.tableId === table.id ? textStyle : undefined}
                />
              </div>
            ))}
          </div>

          <div className="absolute inset-0 pointer-events-none">
            {textBlocks.map((block) => (
              <div key={block.id} className="pointer-events-auto">
                <TextBlockComponent
                  ref={(ref) => {
                    if (ref) {
                      textBlockRefs.current.set(block.id, ref);
                    } else {
                      textBlockRefs.current.delete(block.id);
                    }
                  }}
                  block={block}
                  isActive={activeBlockId === block.id}
                  onSelect={() => selectBlock(block.id)}
                  onUpdate={(updates) => updateTextBlock(block.id, updates)}
                  onDelete={() => deleteTextBlock(block.id)}
                  onMove={(x, y) => moveTextBlock(block.id, x, y)}
                  onResize={(width, height) => resizeTextBlock(block.id, width, height)}
                  onBlurEmpty={() => deleteTextBlock(block.id)}
                />
              </div>
            ))}
          </div>

          <div className="absolute inset-0 pointer-events-none">
            {formulaBlocks.map((formula) => (
              <div key={formula.id} className="pointer-events-auto">
                <FormulaEditor
                  id={formula.id}
                  x={formula.x}
                  y={formula.y}
                  content={formula.content}
                  isActive={activeBlockId === formula.id}
                  onSelect={() => selectBlock(formula.id)}
                  onUpdate={(content) => updateFormulaBlock(formula.id, content)}
                  onDelete={() => deleteFormulaBlock(formula.id)}
                  onMove={(x, y) => moveFormulaBlock(formula.id, x, y)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
