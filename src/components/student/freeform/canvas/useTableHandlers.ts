import { useCallback } from 'react';
import type { TableBlock, TableStyleType, TableColorType, TableBorderOptions } from '../types';

interface UseTableHandlersProps {
  activeBlockId: string | null;
  activeTable: TableBlock | null;
  updateTableBlock: (id: string, updates: Partial<TableBlock>) => void;
  deleteTableBlock: (id: string) => void;
}

export function useTableHandlers({
  activeBlockId,
  activeTable,
  updateTableBlock,
  deleteTableBlock,
}: UseTableHandlersProps) {
  const handleTableStyleChange = useCallback((style: TableStyleType) => {
    if (activeBlockId) {
      updateTableBlock(activeBlockId, { style });
    }
  }, [activeBlockId, updateTableBlock]);

  const handleTableColorChange = useCallback((color: TableColorType) => {
    if (activeBlockId) {
      updateTableBlock(activeBlockId, { color });
    }
  }, [activeBlockId, updateTableBlock]);

  const handleTableBordersChange = useCallback((customBorders: TableBorderOptions) => {
    if (activeBlockId) {
      updateTableBlock(activeBlockId, { customBorders });
    }
  }, [activeBlockId, updateTableBlock]);

  const handleAddTableRow = useCallback(() => {
    if (activeTable && activeBlockId) {
      const newRow = Array(activeTable.cols).fill('');
      updateTableBlock(activeBlockId, {
        data: [...activeTable.data, newRow],
        rows: activeTable.rows + 1,
      });
    }
  }, [activeTable, activeBlockId, updateTableBlock]);

  const handleRemoveTableRow = useCallback(() => {
    if (activeTable && activeTable.rows > 1 && activeBlockId) {
      updateTableBlock(activeBlockId, {
        data: activeTable.data.slice(0, -1),
        rows: activeTable.rows - 1,
      });
    }
  }, [activeTable, activeBlockId, updateTableBlock]);

  const handleAddTableColumn = useCallback(() => {
    if (activeTable && activeBlockId) {
      const newData = activeTable.data.map(row => [...row, '']);
      updateTableBlock(activeBlockId, {
        data: newData,
        cols: activeTable.cols + 1,
      });
    }
  }, [activeTable, activeBlockId, updateTableBlock]);

  const handleRemoveTableColumn = useCallback(() => {
    if (activeTable && activeTable.cols > 1 && activeBlockId) {
      const newData = activeTable.data.map(row => row.slice(0, -1));
      updateTableBlock(activeBlockId, {
        data: newData,
        cols: activeTable.cols - 1,
      });
    }
  }, [activeTable, activeBlockId, updateTableBlock]);

  const handleDeleteTable = useCallback(() => {
    if (activeBlockId) {
      deleteTableBlock(activeBlockId);
    }
  }, [activeBlockId, deleteTableBlock]);

  return {
    handleTableStyleChange,
    handleTableColorChange,
    handleTableBordersChange,
    handleAddTableRow,
    handleRemoveTableRow,
    handleAddTableColumn,
    handleRemoveTableColumn,
    handleDeleteTable,
  };
}
