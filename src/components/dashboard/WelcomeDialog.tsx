import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, 
  Mic, 
  FileText, 
  Clock, 
  ArrowRight,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUserProfile } from "@/hooks/useUserProfile";
import { cn } from "@/lib/utils";

interface WelcomeDialogProps {
  userName: string;
}

export function WelcomeDialog({ userName }: WelcomeDialogProps) {
  const { t } = useTranslation();
  const { profile } = useUserProfile();
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  // Check if user has seen the welcome dialog
  useEffect(() => {
    if (!profile?.user_id) return;
    
    const welcomeKey = `nordiscript_welcome_seen_${profile.user_id}`;
    const hasSeenWelcome = localStorage.getItem(welcomeKey);
    
    if (!hasSeenWelcome) {
      // Small delay to let the dashboard load first
      const timer = setTimeout(() => setIsOpen(true), 500);
      return () => clearTimeout(timer);
    }
  }, [profile?.user_id]);

  const handleDismiss = () => {
    if (profile?.user_id) {
      localStorage.setItem(`nordiscript_welcome_seen_${profile.user_id}`, 'true');
    }
    setIsOpen(false);
  };

  const features = [
    {
      icon: Mic,
      title: t("welcomeDialog.feature1Title"),
      description: t("welcomeDialog.feature1Description"),
    },
    {
      icon: FileText,
      title: t("welcomeDialog.feature2Title"),
      description: t("welcomeDialog.feature2Description"),
    },
    {
      icon: Clock,
      title: t("welcomeDialog.feature3Title"),
      description: t("welcomeDialog.feature3Description"),
    },
  ];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-background/80 backdrop-blur-sm"
          onClick={handleDismiss}
        />

        {/* Dialog */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: "spring", duration: 0.5 }}
          className="relative w-full max-w-lg bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Close button */}
          <button
            onClick={handleDismiss}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-muted transition-colors z-10"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>

          {/* Header with gradient */}
          <div className="relative p-8 pb-6 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mb-4"
            >
              <Sparkles className="w-8 h-8 text-primary" />
            </motion.div>
            
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-2xl font-bold text-foreground"
            >
              {t("welcomeDialog.welcomeUser", { name: userName })}
            </motion.h2>
            
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-muted-foreground mt-2"
            >
              {t("welcomeDialog.introText")}
            </motion.p>
          </div>

          {/* Features */}
          <div className="p-6 space-y-4">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className={cn(
                  "flex items-start gap-4 p-4 rounded-xl transition-colors",
                  currentStep === index ? "bg-primary/5 border border-primary/20" : "hover:bg-muted/50"
                )}
                onMouseEnter={() => setCurrentStep(index)}
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground mt-0.5">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Footer */}
          <div className="p-6 pt-2 flex justify-end">
            <Button onClick={handleDismiss} className="gap-2">
              {t("welcomeDialog.getStarted")}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}