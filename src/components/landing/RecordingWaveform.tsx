import { motion } from "framer-motion";

interface RecordingWaveformProps {
  className?: string;
  barCount?: number;
  isAnimating?: boolean;
}

export const RecordingWaveform = ({ 
  className = "", 
  barCount = 40,
  isAnimating = true 
}: RecordingWaveformProps) => {
  return (
    <div className={`flex items-center justify-center gap-[2px] ${className}`}>
      {Array.from({ length: barCount }).map((_, i) => (
        <motion.div
          key={i}
          className="w-[3px] rounded-full bg-muted-foreground/20"
          animate={isAnimating ? {
            height: [
              `${Math.random() * 8 + 4}px`,
              `${Math.random() * 24 + 8}px`,
              `${Math.random() * 12 + 4}px`,
              `${Math.random() * 20 + 6}px`,
              `${Math.random() * 8 + 4}px`,
            ],
          } : {}}
          transition={{
            duration: 1.2 + Math.random() * 0.8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.03,
          }}
          style={{
            height: isAnimating ? undefined : `${Math.random() * 16 + 4}px`,
          }}
        />
      ))}
    </div>
  );
};
