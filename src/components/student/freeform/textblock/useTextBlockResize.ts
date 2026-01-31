import { useState, useRef } from 'react';
import type { TextBlock } from '../types';

interface UseTextBlockResizeProps {
  block: TextBlock;
  onResize?: (width: number, height: number) => void;
}

export function useTextBlockResize({ block, onResize }: UseTextBlockResizeProps) {
  const [isResizing, setIsResizing] = useState(false);
  const [resizeDirection, setResizeDirection] = useState<string | null>(null);
  const [hasManuallyResized, setHasManuallyResized] = useState(false);
  const resizeStart = useRef({ width: 0, height: 0, x: 0, y: 0 });

  const handleResizeStart = (e: React.MouseEvent, direction: string) => {
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);
    setResizeDirection(direction);
    
    resizeStart.current = {
      width: block.width,
      height: block.height,
      x: e.clientX,
      y: e.clientY,
    };

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - resizeStart.current.x;
      const deltaY = e.clientY - resizeStart.current.y;
      
      let newWidth = resizeStart.current.width;
      let newHeight = resizeStart.current.height;
      
      if (direction.includes('e')) {
        newWidth = Math.max(100, resizeStart.current.width + deltaX);
      }
      if (direction.includes('w')) {
        newWidth = Math.max(100, resizeStart.current.width - deltaX);
      }
      if (direction.includes('s')) {
        newHeight = Math.max(40, resizeStart.current.height + deltaY);
      }
      if (direction.includes('n')) {
        newHeight = Math.max(40, resizeStart.current.height - deltaY);
      }
      
      onResize?.(newWidth, newHeight);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      setResizeDirection(null);
      setHasManuallyResized(true);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  return {
    isResizing,
    resizeDirection,
    hasManuallyResized,
    handleResizeStart,
  };
}
