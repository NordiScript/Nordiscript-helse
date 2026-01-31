import { useState, useEffect } from "react";

interface UseGenerationProgressOptions {
  /** Duration in ms before progress slows down (default: 85000) */
  duration?: number;
  /** Update interval in ms (default: 100) */
  interval?: number;
}

/**
 * Hook for managing AI generation progress animation.
 * Progress accelerates to 80%, then slows to 95%, then completes when generation finishes.
 */
export function useGenerationProgress(
  isGenerating: boolean,
  options: UseGenerationProgressOptions = {}
) {
  const { duration = 85000, interval = 100 } = options;
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (isGenerating) {
      setProgress(0);
      const increment = (100 / duration) * interval;
      
      const timer = setInterval(() => {
        setProgress((prev) => {
          const next = prev + increment;
          // Slow down after 80%
          if (next > 80) {
            return prev + (increment * 0.3);
          }
          return Math.min(next, 95);
        });
      }, interval);

      return () => clearInterval(timer);
    } else {
      // Complete progress when generation finishes
      if (progress > 0 && progress < 100) {
        setProgress(100);
      }
    }
  }, [isGenerating, duration, interval]);

  return progress;
}

/**
 * Get progress stage key for i18n based on current progress value.
 * Returns keys like "student.progress.analyzing", "student.progress.structuring", etc.
 */
export function getProgressStageKey(progress: number, namespace: string = "student"): string {
  if (progress < 30) return `${namespace}.progress.analyzing`;
  if (progress < 60) return `${namespace}.progress.structuring`;
  if (progress < 85) return `${namespace}.progress.generating`;
  return `${namespace}.progress.completing`;
}
