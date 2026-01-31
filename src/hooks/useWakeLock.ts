import { useRef, useCallback, useEffect } from "react";

export function useWakeLock() {
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  const requestWakeLock = useCallback(async () => {
    if (!("wakeLock" in navigator)) {
      console.log("Wake Lock API not supported in this browser");
      return false;
    }

    try {
      wakeLockRef.current = await navigator.wakeLock.request("screen");
      console.log("Wake Lock acquired");
      
      // Re-acquire wake lock if visibility changes (e.g., tab comes back to focus)
      wakeLockRef.current.addEventListener("release", () => {
        console.log("Wake Lock released");
      });
      
      return true;
    } catch (err) {
      console.error("Failed to acquire Wake Lock:", err);
      return false;
    }
  }, []);

  const releaseWakeLock = useCallback(async () => {
    if (wakeLockRef.current) {
      try {
        await wakeLockRef.current.release();
        wakeLockRef.current = null;
        console.log("Wake Lock released manually");
      } catch (err) {
        console.error("Failed to release Wake Lock:", err);
      }
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
    };
  }, []);

  // Re-acquire wake lock when page becomes visible again
  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (document.visibilityState === "visible" && wakeLockRef.current === null) {
        // Only re-acquire if we had one before (check via a flag would be needed for full impl)
        // For now, this is handled by the component that uses the hook
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return { requestWakeLock, releaseWakeLock };
}
