import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useAuth } from "@/hooks/useAuth";
import { useLanguages } from "@/hooks/useLanguages";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

export const STEPS = ["identity", "settings"] as const;
export type Step = typeof STEPS[number];

// Current version of terms - increment when terms change
const TERMS_VERSION = "2026-01-30";

export function useOnboarding() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile, updateProfile, refetchProfile } = useUserProfile();
  const { data: languages } = useLanguages();

  const [currentStep, setCurrentStep] = useState<Step>("identity");
  const [language, setLanguage] = useState(
    i18n.language === "no" || i18n.language === "nb" ? "no" : i18n.language
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const currentStepIndex = STEPS.indexOf(currentStep);

  const displayName =
    profile?.full_name || user?.user_metadata?.full_name || user?.email?.split("@")[0] || "";
  const userEmail = profile?.email || user?.email || "";

  const handleNext = () => {
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < STEPS.length) {
      setCurrentStep(STEPS[nextIndex]);
    }
  };

  const handleBack = () => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      setCurrentStep(STEPS[prevIndex]);
    }
  };

  const handleComplete = async () => {
    if (!termsAccepted) {
      toast({
        title: t("onboarding.error"),
        description: t("onboarding.termsAcceptance.required"),
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Log terms acceptance with metadata
      const termsAcceptanceData = {
        accepted_at: new Date().toISOString(),
        terms_version: TERMS_VERSION,
        language_at_acceptance: language,
        user_agent: navigator.userAgent,
      };

      // For student-only app, set persona to student and log terms acceptance
      const { error } = await updateProfile({
        persona: "student",
        occupation: "student",
      });

      if (error) {
        throw new Error(typeof error === "string" ? error : "Profile update failed");
      }

      // Log terms acceptance to audit_logs table
      if (user?.id) {
        await supabase.from("audit_logs").insert({
          user_id: user.id,
          action: "terms_accepted",
          table_name: "terms_acceptance",
          changes: termsAcceptanceData,
        });
      }

      if (language !== i18n.language) {
        i18n.changeLanguage(language);
        await supabase.from("profiles").update({ preferred_language: language }).eq("user_id", user?.id);
      }

      // Refetch profile to update needsOnboarding state before navigating
      await refetchProfile();

      toast({
        title: t("onboarding.welcomeToast"),
        description: t("onboarding.profileSetup"),
      });

      navigate("/student/dashboard");
    } catch {
      toast({
        title: t("onboarding.error"),
        description: t("onboarding.saveError"),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case "identity":
        return true;
      case "settings":
        return termsAccepted;
      default:
        return false;
    }
  };

  return {
    // State
    currentStep,
    currentStepIndex,
    language,
    isSubmitting,
    languages,
    displayName,
    userEmail,
    termsAccepted,

    // Setters
    setLanguage,
    setTermsAccepted,

    // Handlers
    handleNext,
    handleBack,
    handleComplete,
    canProceed,
  };
}
