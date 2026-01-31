import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

interface CountdownIndicatorProps {
  countdownSeconds: number;
  className?: string;
}

/**
 * Combined countdown indicator showing processing status with animated countdown.
 * Replaces the redundant Clock icon + separate countdown circle pattern.
 */
export function CountdownIndicator({ countdownSeconds, className = "" }: CountdownIndicatorProps) {
  const { t } = useTranslation();
  
  // Calculate progress for the ring (15 seconds total)
  const progress = ((15 - countdownSeconds) / 15) * 100;
  const circumference = 2 * Math.PI * 22; // radius = 22
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className={`flex flex-col items-center justify-center gap-3 py-8 text-center ${className}`}>
      {/* Animated countdown ring with number */}
      <div className="relative w-16 h-16">
        {/* Background circle */}
        <svg className="w-16 h-16 -rotate-90" viewBox="0 0 48 48">
          <circle
            cx="24"
            cy="24"
            r="22"
            fill="none"
            stroke="hsl(var(--primary) / 0.15)"
            strokeWidth="3"
          />
          {/* Progress circle */}
          <motion.circle
            cx="24"
            cy="24"
            r="22"
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </svg>
        {/* Countdown number */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.span 
            key={countdownSeconds}
            initial={{ scale: 1.2, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-xl font-bold text-primary"
          >
            {countdownSeconds}
          </motion.span>
        </div>
      </div>
      
      {/* Processing text */}
      <p className="text-sm text-muted-foreground">
        {t("student.countdown.waitingForTranscription")}
      </p>
    </div>
  );
}
