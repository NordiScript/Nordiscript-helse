import { useRef, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface ExpandableContentProps {
  children: React.ReactNode;
  className?: string;
  baseHeight?: number; // Base height in pixels (default 200)
  maxMultiplier?: number; // Max expansion multiplier (default 3x)
}

/**
 * A container that expands based on content height, up to a maximum multiplier.
 * After reaching max height, content becomes scrollable.
 */
export function ExpandableContent({
  children,
  className,
  baseHeight = 200,
  maxMultiplier = 3,
}: ExpandableContentProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [containerHeight, setContainerHeight] = useState<number | "auto">("auto");

  useEffect(() => {
    if (!contentRef.current) return;

    const updateHeight = () => {
      const contentHeight = contentRef.current?.scrollHeight || 0;
      const maxHeight = baseHeight * maxMultiplier;
      
      if (contentHeight <= baseHeight) {
        // Content fits in base height
        setContainerHeight(baseHeight);
      } else if (contentHeight <= maxHeight) {
        // Content needs more space but is within max
        setContainerHeight(contentHeight);
      } else {
        // Content exceeds max, cap and allow scrolling
        setContainerHeight(maxHeight);
      }
    };

    // Initial calculation
    updateHeight();

    // Watch for content changes
    const observer = new ResizeObserver(updateHeight);
    observer.observe(contentRef.current);

    return () => observer.disconnect();
  }, [baseHeight, maxMultiplier, children]);

  const maxHeight = baseHeight * maxMultiplier;

  return (
    <div
      className={cn("overflow-y-auto transition-all duration-300 ease-out", className)}
      style={{
        height: containerHeight === "auto" ? "auto" : `${containerHeight}px`,
        minHeight: `${baseHeight}px`,
        maxHeight: `${maxHeight}px`,
      }}
    >
      <div ref={contentRef}>{children}</div>
    </div>
  );
}
