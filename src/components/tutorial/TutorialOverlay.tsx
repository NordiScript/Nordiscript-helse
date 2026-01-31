import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useTutorial } from '@/contexts/TutorialContext';
import { usePersona } from '@/contexts/PersonaContext';
import { Button } from '@/components/ui/button';
import { ChevronRight, SkipForward } from 'lucide-react';
import { cn } from '@/lib/utils';

// Persona color mapping - uses semantic CSS variables where possible
const PERSONA_COLORS: Record<string, { bg: string; text: string; border: string; progress: string }> = {
  student: {
    bg: 'bg-primary/10',
    text: 'text-primary dark:text-primary',
    border: 'border-primary/30',
    progress: 'bg-primary',
  },
};

export function TutorialOverlay() {
  const { t } = useTranslation();
  const { isRunning, currentStep, totalSteps, steps, nextStep, skipTutorial } = useTutorial();
  const { persona } = usePersona();
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const observerRef = useRef<MutationObserver | null>(null);
  
  const colors = PERSONA_COLORS[persona || 'helse'] || PERSONA_COLORS.helse;
  const currentStepData = steps[currentStep];
  
  // Find and highlight target element
  useEffect(() => {
    if (!isRunning || !currentStepData) {
      setIsVisible(false);
      return;
    }
    
    const findTarget = () => {
      const target = document.querySelector(currentStepData.target);
      if (target) {
        const rect = target.getBoundingClientRect();
        setTargetRect(rect);
        setIsVisible(true);
        
        // Scroll target into view if needed
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        // Target not found yet, show centered tooltip
        setTargetRect(null);
        setIsVisible(true);
      }
    };
    
    // Initial attempt
    const timer = setTimeout(findTarget, 300);
    
    // Watch for DOM changes
    observerRef.current = new MutationObserver(() => {
      findTarget();
    });
    
    observerRef.current.observe(document.body, {
      childList: true,
      subtree: true,
    });
    
    // Also watch for window resize
    window.addEventListener('resize', findTarget);
    
    return () => {
      clearTimeout(timer);
      observerRef.current?.disconnect();
      window.removeEventListener('resize', findTarget);
    };
  }, [isRunning, currentStep, currentStepData]);
  
  if (!isRunning || !currentStepData) return null;
  
  const getTooltipPosition = () => {
    if (!targetRect) {
      // Center on screen
      return {
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
      };
    }
    
    const padding = 16;
    const tooltipWidth = 360;
    const tooltipHeight = 180;
    
    switch (currentStepData.placement) {
      case 'top':
        return {
          top: targetRect.top - tooltipHeight - padding,
          left: targetRect.left + targetRect.width / 2,
          transform: 'translateX(-50%)',
        };
      case 'bottom':
        return {
          top: targetRect.bottom + padding,
          left: targetRect.left + targetRect.width / 2,
          transform: 'translateX(-50%)',
        };
      case 'left':
        return {
          top: targetRect.top + targetRect.height / 2,
          left: targetRect.left - tooltipWidth - padding,
          transform: 'translateY(-50%)',
        };
      case 'right':
        return {
          top: targetRect.top + targetRect.height / 2,
          left: targetRect.right + padding,
          transform: 'translateY(-50%)',
        };
      case 'center':
      default:
        return {
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
        };
    }
  };
  
  // Get the translated content for the current step
  const stepContent = t(currentStepData.contentKey);
  
  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* SVG Overlay with cutout for spotlight effect */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9998] pointer-events-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <svg
              className="absolute inset-0 w-full h-full"
              style={{ filter: 'url(#blur-filter)' }}
            >
              <defs>
                <filter id="blur-filter">
                  <feGaussianBlur stdDeviation="3" />
                </filter>
                <mask id="spotlight-mask">
                  {/* White = visible, Black = hidden */}
                  <rect x="0" y="0" width="100%" height="100%" fill="white" />
                  {targetRect && (
                    <rect
                      x={targetRect.left - 12}
                      y={targetRect.top - 12}
                      width={targetRect.width + 24}
                      height={targetRect.height + 24}
                      rx="12"
                      ry="12"
                      fill="black"
                    />
                  )}
                </mask>
              </defs>
              {/* Dark overlay with cutout */}
              <rect
                x="0"
                y="0"
                width="100%"
                height="100%"
                fill="rgba(0, 0, 0, 0.7)"
                mask="url(#spotlight-mask)"
              />
            </svg>
            
            {/* Blur layer for the background (not the spotlight) */}
            <div 
              className="absolute inset-0 backdrop-blur-sm"
              style={{
                clipPath: targetRect 
                  ? `polygon(
                      0% 0%, 
                      0% 100%, 
                      ${targetRect.left - 12}px 100%, 
                      ${targetRect.left - 12}px ${targetRect.top - 12}px, 
                      ${targetRect.left + targetRect.width + 12}px ${targetRect.top - 12}px, 
                      ${targetRect.left + targetRect.width + 12}px ${targetRect.top + targetRect.height + 12}px, 
                      ${targetRect.left - 12}px ${targetRect.top + targetRect.height + 12}px, 
                      ${targetRect.left - 12}px 100%, 
                      100% 100%, 
                      100% 0%
                    )`
                  : 'none'
              }}
            />
          </motion.div>
          
          {/* Highlighted element border glow */}
          {targetRect && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={cn(
                "fixed z-[9999] pointer-events-none rounded-xl border-2",
                colors.border.replace('/30', '')
              )}
              style={{
                top: targetRect.top - 12,
                left: targetRect.left - 12,
                width: targetRect.width + 24,
                height: targetRect.height + 24,
                boxShadow: `0 0 20px 4px rgba(45, 125, 94, 0.4)`,
              }}
            />
          )}
          
          {/* Tooltip */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={cn(
              "fixed z-[10000] w-[360px] max-w-[90vw] rounded-xl border bg-card shadow-2xl",
              colors.border
            )}
            style={getTooltipPosition()}
          >
            {/* Progress bar */}
            <div className="h-1.5 rounded-t-xl bg-muted overflow-hidden">
              <motion.div
                className={cn("h-full", colors.progress)}
                initial={{ width: 0 }}
                animate={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            
            <div className="p-5">
              {/* Step indicator */}
              <div className={cn("text-xs font-medium mb-2", colors.text)}>
                {t('tutorial.stepOf', { current: currentStep + 1, total: totalSteps })}
              </div>
              
              {/* Content */}
              <p className="text-foreground text-base leading-relaxed mb-6">
                {stepContent}
              </p>
              
              {/* Actions */}
              <div className="flex items-center justify-between">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={skipTutorial}
                  className="text-muted-foreground hover:text-foreground gap-1.5"
                >
                  <SkipForward className="h-4 w-4" />
                  {t('tutorial.skip')}
                </Button>
                
                <Button
                  onClick={nextStep}
                  size="sm"
                  className={cn("gap-1.5")}
                >
                  {currentStep === totalSteps - 1 ? t('tutorial.finish') : t('tutorial.next')}
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}