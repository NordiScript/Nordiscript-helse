import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { STEPS } from "./hooks/useOnboarding";

interface OnboardingProgressProps {
  currentStepIndex: number;
}

export function OnboardingProgress({ currentStepIndex }: OnboardingProgressProps) {
  return (
    <div className="flex justify-center mb-8">
      <div className="flex items-center gap-2">
        {STEPS.map((step, index) => (
          <div key={step} className="flex items-center">
            <motion.div
              className={cn(
                "w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300",
                index < currentStepIndex
                  ? "bg-primary text-primary-foreground"
                  : index === currentStepIndex
                  ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                  : "bg-muted text-muted-foreground"
              )}
              animate={{ scale: index === currentStepIndex ? 1.1 : 1 }}
            >
              {index < currentStepIndex ? <Check className="w-4 h-4" /> : index + 1}
            </motion.div>
            {index < STEPS.length - 1 && (
              <div className="w-8 h-0.5 bg-muted mx-1">
                <motion.div
                  className="h-full bg-primary"
                  initial={{ width: "0%" }}
                  animate={{ width: index < currentStepIndex ? "100%" : "0%" }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
