/**
 * Countdown hook for transcription processing
 * 
 * After recording stops, provides a 15-second countdown before
 * generation buttons become enabled. This gives Deepgram time to
 * process and store the transcription in the database.
 */

import { useState, useEffect, useRef, useCallback } from "react";

const COUNTDOWN_DURATION_SECONDS = 15;

interface UseTranscriptionCountdownResult {
  /** Seconds remaining in countdown (0 when complete) */
  countdownSeconds: number;
  /** Whether countdown is currently active */
  isCountingDown: boolean;
  /** Whether countdown has completed and generation is ready */
  isReadyToGenerate: boolean;
  /** Call this when recording stops to start countdown */
  startCountdown: () => void;
  /** Call this to reset (e.g., when starting a new recording) */
  resetCountdown: () => void;
}

export function useTranscriptionCountdown(): UseTranscriptionCountdownResult {
  const [countdownSeconds, setCountdownSeconds] = useState(0);
  const [isCountingDown, setIsCountingDown] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const cleanup = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startCountdown = useCallback(() => {
    cleanup();
    setCountdownSeconds(COUNTDOWN_DURATION_SECONDS);
    setIsCountingDown(true);
    setHasCompleted(false);
    console.log("⏱️ [Countdown] Starting 15-second countdown");

    intervalRef.current = setInterval(() => {
      setCountdownSeconds((prev) => {
        if (prev <= 1) {
          cleanup();
          setIsCountingDown(false);
          setHasCompleted(true);
          console.log("✅ [Countdown] Complete - ready to generate");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [cleanup]);

  const resetCountdown = useCallback(() => {
    cleanup();
    setCountdownSeconds(0);
    setIsCountingDown(false);
    setHasCompleted(false);
    console.log("🔄 [Countdown] Reset");
  }, [cleanup]);

  // Cleanup on unmount
  useEffect(() => {
    return () => cleanup();
  }, [cleanup]);

  return {
    countdownSeconds,
    isCountingDown,
    isReadyToGenerate: hasCompleted,
    startCountdown,
    resetCountdown,
  };
}
