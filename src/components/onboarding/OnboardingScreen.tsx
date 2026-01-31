import { motion, AnimatePresence } from "framer-motion";
import { useOnboarding } from "./hooks/useOnboarding";
import { OnboardingBackground } from "./OnboardingBackground";
import { OnboardingProgress } from "./OnboardingProgress";
import { IdentityStep, SettingsStep } from "./steps";
import logo from "@/assets/NordiScript.svg";

export function OnboardingScreen() {
  const {
    currentStep,
    currentStepIndex,
    language,
    isSubmitting,
    languages,
    displayName,
    userEmail,
    termsAccepted,
    setLanguage,
    setTermsAccepted,
    handleNext,
    handleBack,
    handleComplete,
  } = useOnboarding();

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <OnboardingBackground />

      <div className="w-full max-w-4xl">
        {/* Logo */}
        <motion.div
          className="flex justify-center mb-6"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <img src={logo} alt="NordiScript" className="h-10" />
        </motion.div>

        {/* Progress indicator */}
        <OnboardingProgress currentStepIndex={currentStepIndex} />

        <AnimatePresence mode="wait">
          {currentStep === "identity" && (
            <IdentityStep displayName={displayName} userEmail={userEmail} onNext={handleNext} />
          )}

          {currentStep === "settings" && (
            <SettingsStep
              language={language}
              setLanguage={setLanguage}
              languages={languages}
              isSubmitting={isSubmitting}
              termsAccepted={termsAccepted}
              setTermsAccepted={setTermsAccepted}
              onBack={handleBack}
              onComplete={handleComplete}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
