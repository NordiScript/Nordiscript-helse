import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { User, Mic, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { MicrophoneTest } from "../MicrophoneTest";

interface IdentityStepProps {
  displayName: string;
  userEmail: string;
  onNext: () => void;
}

export function IdentityStep({ displayName, userEmail, onNext }: IdentityStepProps) {
  const { t } = useTranslation();

  return (
    <motion.div
      key="identity"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <div className="text-center">
        <h1 className="text-3xl font-bold text-foreground mb-2">{t("onboarding.welcome")}</h1>
        <p className="text-muted-foreground text-lg">{t("onboarding.customizeExperience")}</p>
      </div>

      <Card className="p-6 max-w-md mx-auto">
        <div className="space-y-4">
          <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="w-7 h-7 text-primary" />
            </div>
            <div className="flex-1">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                {t("onboarding.yourName")}
              </Label>
              <p className="text-lg font-semibold">{displayName || t("onboarding.user")}</p>
              <p className="text-sm text-muted-foreground">{userEmail}</p>
            </div>
          </div>

          <div className="pt-4 border-t">
            <h3 className="font-medium mb-3 flex items-center gap-2">
              <Mic className="w-4 h-4" />
              {t("onboarding.microphoneTest")}
            </h3>
            <MicrophoneTest />
          </div>
        </div>
      </Card>

      <div className="flex justify-center">
        <Button size="lg" onClick={onNext} className="gap-2 min-w-40">
          {t("onboarding.continue")}
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </motion.div>
  );
}
