import React, { useRef, useEffect, useCallback, useState } from 'react';
import type { DrawingPath } from './types';

interface DrawingCanvasProps {
  paths: DrawingPath[];
  isDrawing: boolean;
  color: string;
  lineWidth: number;
  onAddPath: (path: Omit<DrawingPath, 'id'>) => void;
  onCanvasClick?: (x: number, y: number) => void;
  isEraserMode?: boolean;
}

export function DrawingCanvas({
  paths,
  isDrawing,
  color,
  lineWidth,
  onAddPath,
  onCanvasClick,
  isEraserMode = false,
}: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isActive, setIsActive] = useState(false);
  const currentPath = useRef<{ x: number; y: number }[]>([]);

  // Resize canvas to match container
  useEffect(() => {
    const resizeCanvas = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const rect = container.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
      redrawPaths();
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, []);

  // Redraw all paths
  const redrawPaths = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    paths.forEach(path => {
      if (path.points.length < 2) return;
      
      ctx.beginPath();
      ctx.strokeStyle = path.color;
      ctx.lineWidth = path.lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      
      ctx.moveTo(path.points[0].x, path.points[0].y);
      for (let i = 1; i < path.points.length; i++) {
        ctx.lineTo(path.points[i].x, path.points[i].y);
      }
      ctx.stroke();
    });
  }, [paths]);

  useEffect(() => {
    redrawPaths();
  }, [paths, redrawPaths]);

  const getCoords = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    if ('touches' in e) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) {
      // If not in draw mode, pass click to parent
      const coords = getCoords(e);
      onCanvasClick?.(coords.x, coords.y);
      return;
    }

    setIsActive(true);
    const coords = getCoords(e);
    currentPath.current = [coords];

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.strokeStyle = isEraserMode ? '#ffffff' : color;
    ctx.lineWidth = isEraserMode ? lineWidth * 3 : lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.moveTo(coords.x, coords.y);
  };

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isActive || !isDrawing) return;

    const coords = getCoords(e);
    currentPath.current.push(coords);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
  };

  const handleEnd = () => {
    if (!isActive || !isDrawing) return;
    setIsActive(false);

    if (currentPath.current.length > 1) {
      onAddPath({
        points: currentPath.current,
        color: isEraserMode ? '#ffffff' : color,
        lineWidth: isEraserMode ? lineWidth * 3 : lineWidth,
      });
    }
    currentPath.current = [];
  };

  return (
    <div 
      ref={containerRef} 
      className="absolute inset-0"
      style={{ 
        cursor: isDrawing ? 'crosshair' : 'default',
        pointerEvents: isDrawing ? 'auto' : 'none',
      }}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0"
        style={{ touchAction: isDrawing ? 'none' : 'auto' }}
        onMouseDown={handleStart}
        onMouseMove={handleMove}
        onMouseUp={handleEnd}
        onMouseLeave={handleEnd}
        onTouchStart={handleStart}
        onTouchMove={handleMove}
        onTouchEnd={handleEnd}
      />
    </div>
  );
}
