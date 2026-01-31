import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Globe, ArrowLeft, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Language {
  code: string;
  flag: string;
  native_name: string;
}

interface SettingsStepProps {
  language: string;
  setLanguage: (lang: string) => void;
  languages: Language[] | undefined;
  isSubmitting: boolean;
  termsAccepted: boolean;
  setTermsAccepted: (accepted: boolean) => void;
  onBack: () => void;
  onComplete: () => void;
}

export function SettingsStep({
  language,
  setLanguage,
  languages,
  isSubmitting,
  termsAccepted,
  setTermsAccepted,
  onBack,
  onComplete,
}: SettingsStepProps) {
  const { t } = useTranslation();

  return (
    <motion.div
      key="settings"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <div className="text-center">
        <h1 className="text-3xl font-bold text-foreground mb-2">{t("onboarding.finalSettings")}</h1>
        <p className="text-muted-foreground">{t("onboarding.chooseLanguage")}</p>
      </div>

      <Card className="p-6 max-w-md mx-auto space-y-6">
        {/* Language selector */}
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Globe className="w-4 h-4" />
            {t("onboarding.systemLanguage")}
          </Label>
          <Select value={language} onValueChange={setLanguage}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {languages?.map((lang) => (
                <SelectItem key={lang.code} value={lang.code}>
                  {lang.flag} {lang.native_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Terms acceptance */}
        <div className="space-y-2 pt-4 border-t">
          <div className="flex items-start gap-3">
            <Checkbox
              id="terms-acceptance"
              checked={termsAccepted}
              onCheckedChange={(checked) => setTermsAccepted(checked === true)}
              className="mt-1"
            />
            <Label
              htmlFor="terms-acceptance"
              className="text-sm leading-relaxed cursor-pointer"
            >
              {t("onboarding.termsAcceptance.label")}{" "}
              <Link
                to="/student/vilkar"
                target="_blank"
                className="text-primary hover:underline font-medium"
              >
                {t("onboarding.termsAcceptance.termsLink")}
              </Link>{" "}
              {t("onboarding.termsAcceptance.and")}{" "}
              <Link
                to="/student/personvern"
                target="_blank"
                className="text-primary hover:underline font-medium"
              >
                {t("onboarding.termsAcceptance.privacyLink")}
              </Link>
            </Label>
          </div>
          {!termsAccepted && (
            <p className="text-xs text-muted-foreground ml-7">
              {t("onboarding.termsAcceptance.required")}
            </p>
          )}
        </div>

        {/* Summary */}
        <div className="pt-4 border-t space-y-3">
          <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            {t("onboarding.summary")}
          </h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t("onboarding.language")}:</span>
              <span className="font-medium">
                {languages?.find((l) => l.code === language)?.native_name || language}
              </span>
            </div>
          </div>
        </div>
      </Card>

      <div className="flex justify-center gap-4">
        <Button variant="outline" size="lg" onClick={onBack} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          {t("onboarding.back")}
        </Button>
        <Button 
          size="lg" 
          onClick={onComplete} 
          disabled={isSubmitting || !termsAccepted} 
          className="gap-2 min-w-48"
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              {t("onboarding.completeSetup")}
              <Check className="w-4 h-4" />
            </>
          )}
        </Button>
      </div>
    </motion.div>
  );
}
