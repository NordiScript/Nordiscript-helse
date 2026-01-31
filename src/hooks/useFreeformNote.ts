import { useState, useCallback, useRef } from 'react';
import type {
  TextBlock,
  DrawingPath,
  TableBlock,
  FormulaBlock,
  FreeformNoteData,
  ToolMode,
  TextStyleOptions,
  ToolbarTab,
} from '@/components/student/freeform/types';
import { DEFAULT_TEXT_STYLE } from '@/components/student/freeform/types';

interface UseFreeformNoteOptions {
  initialData?: FreeformNoteData;
  onChange?: (data: FreeformNoteData) => void;
}

export function useFreeformNote({ initialData, onChange }: UseFreeformNoteOptions = {}) {
  const [textBlocks, setTextBlocks] = useState<TextBlock[]>(initialData?.textBlocks || []);
  const [drawingPaths, setDrawingPaths] = useState<DrawingPath[]>(initialData?.drawingPaths || []);
  const [tableBlocks, setTableBlocks] = useState<TableBlock[]>(initialData?.tableBlocks || []);
  const [formulaBlocks, setFormulaBlocks] = useState<FormulaBlock[]>(initialData?.formulaBlocks || []);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [toolMode, setToolMode] = useState<ToolMode>('text');
  const [activeTab, setActiveTab] = useState<ToolbarTab>('text');
  const [textStyle, setTextStyle] = useState<TextStyleOptions>(DEFAULT_TEXT_STYLE);
  const [drawColor, setDrawColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(4);
  
  const blockIdCounter = useRef(0);
  const pathIdCounter = useRef(0);
  const tableIdCounter = useRef(0);
  const formulaIdCounter = useRef(0);

  const generateBlockId = () => `block-${Date.now()}-${blockIdCounter.current++}`;
  const generatePathId = () => `path-${Date.now()}-${pathIdCounter.current++}`;
  const generateTableId = () => `table-${Date.now()}-${tableIdCounter.current++}`;
  const generateFormulaId = () => `formula-${Date.now()}-${formulaIdCounter.current++}`;

  const notifyChange = useCallback(() => {
    onChange?.({
      textBlocks,
      drawingPaths,
      tableBlocks,
      formulaBlocks,
      canvasWidth: 0,
      canvasHeight: 0,
    });
  }, [textBlocks, drawingPaths, tableBlocks, formulaBlocks, onChange]);

  const addTextBlock = useCallback((x: number, y: number) => {
    const newBlock: TextBlock = {
      id: generateBlockId(),
      x,
      y,
      width: 200,
      height: 40,
      content: '',
      ...textStyle,
    };
    setTextBlocks(prev => [...prev, newBlock]);
    setActiveBlockId(newBlock.id);
    return newBlock.id;
  }, [textStyle]);

  const updateTextBlock = useCallback((id: string, updates: Partial<TextBlock>) => {
    setTextBlocks(prev =>
      prev.map(block => (block.id === id ? { ...block, ...updates } : block))
    );
  }, []);

  const deleteTextBlock = useCallback((id: string) => {
    setTextBlocks(prev => prev.filter(block => block.id !== id));
    if (activeBlockId === id) {
      setActiveBlockId(null);
    }
  }, [activeBlockId]);

  const moveTextBlock = useCallback((id: string, x: number, y: number) => {
    updateTextBlock(id, { x, y });
  }, [updateTextBlock]);

  const resizeTextBlock = useCallback((id: string, width: number, height: number) => {
    updateTextBlock(id, { width, height });
  }, [updateTextBlock]);

  const addDrawingPath = useCallback((path: Omit<DrawingPath, 'id'>) => {
    const newPath: DrawingPath = {
      id: generatePathId(),
      ...path,
    };
    setDrawingPaths(prev => [...prev, newPath]);
    return newPath.id;
  }, []);

  const clearDrawing = useCallback(() => {
    setDrawingPaths([]);
  }, []);

  // Table block actions
  const addTableBlock = useCallback((x: number, y: number, rows: number, cols: number) => {
    const data = Array.from({ length: rows }, () => Array(cols).fill(''));
    const newTable: TableBlock = {
      id: generateTableId(),
      x,
      y,
      rows,
      cols,
      data,
      style: 'simple',
      color: 'blue',
    };
    setTableBlocks(prev => [...prev, newTable]);
    setActiveBlockId(newTable.id);
    return newTable.id;
  }, []);

  const updateTableBlock = useCallback((id: string, updates: Partial<TableBlock>) => {
    setTableBlocks(prev =>
      prev.map(table => (table.id === id ? { ...table, ...updates } : table))
    );
  }, []);

  const deleteTableBlock = useCallback((id: string) => {
    setTableBlocks(prev => prev.filter(table => table.id !== id));
    if (activeBlockId === id) {
      setActiveBlockId(null);
    }
  }, [activeBlockId]);

  const moveTableBlock = useCallback((id: string, x: number, y: number) => {
    updateTableBlock(id, { x, y });
  }, [updateTableBlock]);

  // Formula block actions
  const addFormulaBlock = useCallback((x: number, y: number) => {
    const newFormula: FormulaBlock = {
      id: generateFormulaId(),
      x,
      y,
      content: '',
    };
    setFormulaBlocks(prev => [...prev, newFormula]);
    setActiveBlockId(newFormula.id);
    return newFormula.id;
  }, []);

  const updateFormulaBlock = useCallback((id: string, content: string) => {
    setFormulaBlocks(prev =>
      prev.map(formula => (formula.id === id ? { ...formula, content } : formula))
    );
  }, []);

  const deleteFormulaBlock = useCallback((id: string) => {
    setFormulaBlocks(prev => prev.filter(formula => formula.id !== id));
    if (activeBlockId === id) {
      setActiveBlockId(null);
    }
  }, [activeBlockId]);

  const moveFormulaBlock = useCallback((id: string, x: number, y: number) => {
    setFormulaBlocks(prev =>
      prev.map(formula => (formula.id === id ? { ...formula, x, y } : formula))
    );
  }, []);

  const selectBlock = useCallback((id: string | null) => {
    setActiveBlockId(id);
  }, []);

  const applyStyleToActiveBlock = useCallback((style: Partial<TextStyleOptions>) => {
    setTextStyle(prev => ({ ...prev, ...style }));
    if (activeBlockId) {
      updateTextBlock(activeBlockId, style);
    }
  }, [activeBlockId, updateTextBlock]);

  const getData = useCallback((): FreeformNoteData => ({
    textBlocks,
    drawingPaths,
    tableBlocks,
    formulaBlocks,
    canvasWidth: 0,
    canvasHeight: 0,
  }), [textBlocks, drawingPaths, tableBlocks, formulaBlocks]);

  const loadData = useCallback((data: FreeformNoteData) => {
    setTextBlocks(data.textBlocks || []);
    setDrawingPaths(data.drawingPaths || []);
    setTableBlocks(data.tableBlocks || []);
    setFormulaBlocks(data.formulaBlocks || []);
  }, []);

  const clearAll = useCallback(() => {
    setTextBlocks([]);
    setDrawingPaths([]);
    setTableBlocks([]);
    setFormulaBlocks([]);
    setActiveBlockId(null);
  }, []);

  return {
    // State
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

    // Setters
    setToolMode,
    setActiveTab,
    setDrawColor,
    setLineWidth,

    // Text block actions
    addTextBlock,
    updateTextBlock,
    deleteTextBlock,
    moveTextBlock,
    resizeTextBlock,
    selectBlock,
    applyStyleToActiveBlock,

    // Drawing actions
    addDrawingPath,
    clearDrawing,

    // Table actions
    addTableBlock,
    updateTableBlock,
    deleteTableBlock,
    moveTableBlock,

    // Formula actions
    addFormulaBlock,
    updateFormulaBlock,
    deleteFormulaBlock,
    moveFormulaBlock,

    // Data actions
    getData,
    loadData,
    clearAll,
  };
}
