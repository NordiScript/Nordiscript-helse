import { useTranslation } from "react-i18next";
import { useEffect, useState, useRef } from "react";

interface TranscriptionFlyBannerProps {
  isActive: boolean;
}

export function TranscriptionFlyBanner({ isActive }: TranscriptionFlyBannerProps) {
  const { t } = useTranslation();
  const [recordedLevels, setRecordedLevels] = useState<number[]>([]);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number>();
  
  const maxBars = 200; // Reduced for better performance while still filling width

  useEffect(() => {
    if (!isActive) {
      // Clean up when not active
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
      analyserRef.current = null;
      setRecordedLevels([]);
      return;
    }

    const setupAudio = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;

        const audioContext = new AudioContext();
        audioContextRef.current = audioContext;

        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.7;
        analyserRef.current = analyser;

        const source = audioContext.createMediaStreamSource(stream);
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        let lastTime = 0;
        const sampleInterval = 100; // ms between samples (reduced for better performance)

        const updateLevels = (time: number) => {
          if (!analyserRef.current) return;

          if (time - lastTime >= sampleInterval) {
            analyserRef.current.getByteFrequencyData(dataArray);

            // Get average level from frequency data
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
              sum += dataArray[i];
            }
            const avgLevel = sum / dataArray.length / 255;
            
            // Amplify and normalize (flat line when silent)
            const normalizedLevel = Math.min(1, avgLevel * 3);

            setRecordedLevels(prev => {
              const newLevels = [...prev, normalizedLevel];
              // Keep only the last maxBars levels
              if (newLevels.length > maxBars) {
                return newLevels.slice(-maxBars);
              }
              return newLevels;
            });

            lastTime = time;
          }

          animationRef.current = requestAnimationFrame(updateLevels);
        };

        animationRef.current = requestAnimationFrame(updateLevels);
      } catch (error) {
        console.error("Error setting up audio for banner:", error);
      }
    };

    setupAudio();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [isActive]);

  if (!isActive) {
    return null;
  }

  return (
    <div className="relative w-full h-10 overflow-hidden bg-[hsl(168,42%,36%,0.06)] border-b border-[hsl(168,42%,36%,0.12)]">
      <div className="flex h-full w-full items-center">
        {/* Recorded waveform - starts at divider, scrolls left off-screen */}
        <div className="flex-1 flex items-center justify-end h-full pl-4 pr-1 gap-[2px] overflow-hidden will-change-contents">
          {recordedLevels.map((level, i) => (
            <div
              key={i}
              className="w-[3px] rounded-full bg-[hsl(168,42%,36%)] shrink-0"
              style={{
                height: `${Math.max(2, level * 24)}px`,
                opacity: 0.6 + level * 0.4,
                willChange: 'height',
              }}
            />
          ))}
        </div>

        {/* Vertical divider/playhead */}
        <div className="flex items-center shrink-0 px-1">
          <div className="w-0.5 h-6 bg-[hsl(168,42%,36%,0.6)] rounded-full" />
        </div>

        {/* Horizontal line to the right of divider - represents "now" */}
        <div className="flex items-center shrink-0 pr-3">
          <div className="w-8 h-[2px] bg-muted-foreground/25 rounded-full" />
        </div>

        {/* Transcription label on right */}
        <div className="flex items-center justify-center pr-4 shrink-0">
          <div className="flex items-center gap-2 px-3 py-1 rounded-md bg-[hsl(168,42%,36%,0.1)] border border-[hsl(168,42%,36%,0.18)]">
            <div className="w-1.5 h-1.5 rounded-full bg-[hsl(168,42%,36%)] animate-pulse" />
            <span className="text-[11px] font-medium text-[hsl(168,42%,36%)] whitespace-nowrap">
              {t("student.transcription.inProgressLabel")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
