import React from 'react';
import { useTranslation } from 'react-i18next';
import { ZoomIn, ZoomOut } from 'lucide-react';

interface ZoomControlsProps {
  zoomLevel: number;
  minZoom: number;
  maxZoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
}

export function ZoomControls({
  zoomLevel,
  minZoom,
  maxZoom,
  onZoomIn,
  onZoomOut,
  onZoomReset,
}: ZoomControlsProps) {
  const { t } = useTranslation();

  return (
    <div className="absolute bottom-4 right-4 z-50 flex items-center gap-1 bg-background/90 backdrop-blur-sm border border-border rounded-lg p-1 shadow-md">
      <button
        onClick={onZoomOut}
        disabled={zoomLevel <= minZoom}
        className="h-8 w-8 flex items-center justify-center rounded hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        title={t('student.freeform.zoomOut')}
      >
        <ZoomOut className="h-4 w-4" />
      </button>
      <button
        onClick={onZoomReset}
        className="h-8 px-2 text-xs font-medium hover:bg-muted rounded transition-colors min-w-[50px]"
        title={t('student.freeform.resetZoom')}
      >
        {Math.round(zoomLevel * 100)}%
      </button>
      <button
        onClick={onZoomIn}
        disabled={zoomLevel >= maxZoom}
        className="h-8 w-8 flex items-center justify-center rounded hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        title={t('student.freeform.zoomIn')}
      >
        <ZoomIn className="h-4 w-4" />
      </button>
    </div>
  );
}
