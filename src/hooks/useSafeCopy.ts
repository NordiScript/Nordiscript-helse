import { useState, useEffect, useRef, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { markdownToHtml } from "@/lib/markdownToHtml";

const CLIPBOARD_CLEAR_DELAY = 60000; // 60 seconds

interface UseSafeCopyOptions {
  patientIdHash?: string;
}

export function useSafeCopy(options: UseSafeCopyOptions = {}) {
  const { t } = useTranslation();
  const [isActive, setIsActive] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);

  const clearClipboard = useCallback(async () => {
    try {
      await navigator.clipboard.writeText("");
    } catch (error) {
      // Clipboard API might fail if page is not focused
      console.warn("Could not clear clipboard:", error);
    }
    setIsActive(false);
    setRemainingSeconds(0);
  }, []);

  const cleanup = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
  }, []);

  const logCopyAction = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("audit_logs").insert({
          user_id: user.id,
          action: "COPY_TO_CLIPBOARD",
          patient_id_hash: options.patientIdHash || null,
        });
      }
    } catch (error) {
      console.error("Failed to log copy action:", error);
    }
  };

  const safeCopy = async (text: string) => {
    // Clear any existing timers
    cleanup();

    try {
      // Convert markdown to HTML for rich text copying
      const htmlContent = markdownToHtml(text);
      
      // Try to copy as rich text (HTML) first, with plain text fallback
      try {
        const blob = new Blob([htmlContent], { type: 'text/html' });
        const plainBlob = new Blob([text], { type: 'text/plain' });
        
        await navigator.clipboard.write([
          new ClipboardItem({
            'text/html': blob,
            'text/plain': plainBlob,
          })
        ]);
      } catch {
        // Fallback to plain text if ClipboardItem is not supported
        await navigator.clipboard.writeText(text);
      }
      
      // Log the copy action to audit_logs
      await logCopyAction();

      setIsActive(true);
      setRemainingSeconds(60);

      // Start countdown
      countdownRef.current = setInterval(() => {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            cleanup();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      // Set timer to clear clipboard after 60 seconds
      timerRef.current = setTimeout(() => {
        clearClipboard();
        cleanup();
        toast({
          title: t('clipboard.clipboardCleared'),
          description: t('clipboard.sensitiveInfoRemoved'),
        });
      }, CLIPBOARD_CLEAR_DELAY);

      toast({
        title: t('clipboard.copiedWithFormatting'),
        description: t('clipboard.formattingPreserved'),
      });

      return true;
    } catch (error) {
      console.error("Failed to copy:", error);
      toast({
        title: t('clipboard.copyFailed'),
        description: t('clipboard.couldNotCopy'),
        variant: "destructive",
      });
      return false;
    }
  };

  // Handle visibility change - clear clipboard if user switches away for too long
  useEffect(() => {
    const handleVisibilityChange = () => {
      // Timer continues running even if tab is hidden
      // The clipboard will be cleared after 60 seconds regardless
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      cleanup();
    };
  }, [cleanup]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanup();
      if (isActive) {
        clearClipboard();
      }
    };
  }, [cleanup, clearClipboard, isActive]);

  const progress = isActive ? (remainingSeconds / 60) * 100 : 0;

  return {
    safeCopy,
    isActive,
    remainingSeconds,
    progress,
    clearNow: clearClipboard,
  };
}