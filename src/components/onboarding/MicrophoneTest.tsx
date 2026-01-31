import { useState, useEffect, useRef, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Mic, MicOff, Check, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface MicrophoneTestProps {
  className?: string;
}

type MicStatus = "idle" | "requesting" | "active" | "denied" | "error";

export function MicrophoneTest({ className }: MicrophoneTestProps) {
  const { t } = useTranslation();
  const [status, setStatus] = useState<MicStatus>("idle");
  const [levels, setLevels] = useState<number[]>(Array(24).fill(0));
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number | null>(null);

  const cleanup = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    analyserRef.current = null;
  }, []);

  const startMicrophoneTest = useCallback(async () => {
    cleanup();
    setStatus("requesting");
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;
      
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.8;
      analyserRef.current = analyser;
      
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
      
      setStatus("active");
      
      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      
      const updateLevels = () => {
        if (!analyserRef.current) return;
        
        analyserRef.current.getByteFrequencyData(dataArray);
        
        const newLevels = Array(24).fill(0).map((_, i) => {
          const index = Math.floor(i * dataArray.length / 24);
          return dataArray[index] / 255;
        });
        
        setLevels(newLevels);
        animationRef.current = requestAnimationFrame(updateLevels);
      };
      
      updateLevels();
    } catch (error: unknown) {
      console.error("Microphone access error:", error);
      const errorName = error instanceof DOMException ? error.name : "";
      if (errorName === "NotAllowedError" || errorName === "PermissionDeniedError") {
        setStatus("denied");
      } else {
        setStatus("error");
      }
    }
  }, [cleanup]);

  useEffect(() => {
    startMicrophoneTest();
    return cleanup;
  }, [startMicrophoneTest, cleanup]);

  const statusText = {
    idle: t('microphone.clickToTest'),
    requesting: t('microphone.requestingAccess'),
    active: t('microphone.detected'),
    denied: t('microphone.pleaseAllow'),
    error: t('microphone.errorOccurred'),
  };

  const StatusIcon = status === "active" ? Check : status === "denied" || status === "error" ? AlertCircle : Mic;

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
            status === "active" ? "bg-green-500/20 text-green-500" :
            status === "denied" || status === "error" ? "bg-destructive/20 text-destructive" :
            "bg-muted text-muted-foreground"
          )}>
            {status === "active" ? <Mic className="w-4 h-4" /> : 
             status === "denied" || status === "error" ? <MicOff className="w-4 h-4" /> :
             <Mic className="w-4 h-4" />}
          </div>
          <span className={cn(
            "text-sm font-medium",
            status === "active" ? "text-green-500" :
            status === "denied" || status === "error" ? "text-destructive" :
            "text-muted-foreground"
          )}>
            {statusText[status]}
          </span>
        </div>
        
        {(status === "denied" || status === "error") && (
          <button
            onClick={startMicrophoneTest}
            className="text-xs text-primary hover:underline"
          >
            {t('microphone.tryAgain')}
          </button>
        )}
      </div>
      
      {/* Visualizer */}
      <div className="h-16 bg-muted/30 rounded-xl overflow-hidden flex items-center justify-center gap-[2px] px-4">
        {levels.map((level, i) => (
          <motion.div
            key={i}
            className={cn(
              "w-1.5 rounded-full",
              status === "active" ? "bg-primary" : "bg-muted-foreground/30"
            )}
            animate={{
              height: status === "active" ? Math.max(4, level * 48) : 4,
              opacity: status === "active" ? 0.5 + level * 0.5 : 0.3,
            }}
            transition={{ duration: 0.05 }}
          />
        ))}
      </div>
      
      <p className="text-xs text-muted-foreground text-center">
        {t('microphone.speakToTest')}
      </p>
    </div>
  );
}