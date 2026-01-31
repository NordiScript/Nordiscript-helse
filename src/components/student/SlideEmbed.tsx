import { useEffect, useRef, useState, memo } from 'react';
import { useTranslation } from 'react-i18next';
import * as pdfjsLib from 'pdfjs-dist';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, FileImage } from 'lucide-react';
import { cn } from '@/lib/utils';

// Set up the worker - using CDN for compatibility
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

interface SlideEmbedProps {
  /** URL to the PDF file */
  pdfUrl: string;
  /** Page number to render (1-indexed) */
  pageNumber: number;
  /** Optional CSS class for the container */
  className?: string;
  /** Max width for the rendered slide (default: 600) */
  maxWidth?: number;
  /** Whether to show slide number badge */
  showSlideNumber?: boolean;
}

/**
 * SlideEmbed renders a specific page from a PDF as an image.
 * Uses pdf.js for client-side rendering.
 */
export const SlideEmbed = memo(function SlideEmbed({
  pdfUrl,
  pageNumber,
  className,
  maxWidth = 600,
  showSlideNumber = true,
}: SlideEmbedProps) {
  const { t } = useTranslation('student');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);

  useEffect(() => {
    let cancelled = false;

    const renderPage = async () => {
      if (!pdfUrl || !canvasRef.current) return;

      setLoading(true);
      setError(null);

      try {
        // Load the PDF document (cache it for re-renders)
        if (!pdfDocRef.current) {
          const loadingTask = pdfjsLib.getDocument({
            url: pdfUrl,
            cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.9.155/cmaps/',
            cMapPacked: true,
          });
          pdfDocRef.current = await loadingTask.promise;
        }

        const pdf = pdfDocRef.current;

        // Validate page number
        if (pageNumber < 1 || pageNumber > pdf.numPages) {
          throw new Error(`Side ${pageNumber} finnes ikke i dokumentet (${pdf.numPages} sider totalt)`);
        }

        // Get the page
        const page = await pdf.getPage(pageNumber);
        
        if (cancelled) return;

        // Calculate scale to fit maxWidth
        const originalViewport = page.getViewport({ scale: 1 });
        const scale = Math.min(maxWidth / originalViewport.width, 2); // Max 2x for quality
        const viewport = page.getViewport({ scale });

        // Set canvas dimensions
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        
        if (!context) {
          throw new Error(t('slideEmbed.canvasContextError'));
        }

        // Use device pixel ratio for sharp rendering on retina displays
        const pixelRatio = window.devicePixelRatio || 1;
        canvas.width = viewport.width * pixelRatio;
        canvas.height = viewport.height * pixelRatio;
        canvas.style.width = `${viewport.width}px`;
        canvas.style.height = `${viewport.height}px`;

        setDimensions({ width: viewport.width, height: viewport.height });

        context.scale(pixelRatio, pixelRatio);

        // Render the page
        await page.render({
          canvasContext: context,
          viewport: viewport,
        }).promise;

        if (!cancelled) {
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          console.error('SlideEmbed render error:', err);
          setError(err instanceof Error ? err.message : t('slideEmbed.loadError'));
          setLoading(false);
        }
      }
    };

    renderPage();

    return () => {
      cancelled = true;
    };
  }, [pdfUrl, pageNumber, maxWidth]);

  // Cleanup PDF document on unmount
  useEffect(() => {
    return () => {
      if (pdfDocRef.current) {
        pdfDocRef.current.destroy();
        pdfDocRef.current = null;
      }
    };
  }, [pdfUrl]);

  if (error) {
    return (
      <div 
        className={cn(
          "flex flex-col items-center justify-center p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive",
          className
        )}
        style={{ maxWidth }}
      >
        <AlertCircle className="h-8 w-8 mb-2" />
        <p className="text-sm text-center">{error}</p>
      </div>
    );
  }

  return (
    <div 
      className={cn(
        "relative inline-block my-4 rounded-lg overflow-hidden shadow-md bg-muted",
        className
      )}
      style={{ maxWidth }}
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted">
          <Skeleton className="w-full h-full min-h-[200px]" />
          <div className="absolute flex flex-col items-center text-muted-foreground">
            <FileImage className="h-8 w-8 mb-2 animate-pulse" />
            <span className="text-sm">{t('slideEmbed.loadingSlide', { page: pageNumber })}</span>
          </div>
        </div>
      )}
      
      <canvas 
        ref={canvasRef} 
        className={cn(
          "block mx-auto transition-opacity duration-200",
          loading ? "opacity-0" : "opacity-100"
        )}
      />

      {showSlideNumber && !loading && !error && (
        <div className="absolute bottom-2 right-2 bg-background/80 backdrop-blur-sm text-foreground text-xs px-2 py-1 rounded-md border border-border">
          Lysbilde {pageNumber}
        </div>
      )}
    </div>
  );
});

export default SlideEmbed;
