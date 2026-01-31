import { ReactNode } from "react";
import { useUserProfile } from "@/hooks/useUserProfile";
import { OnboardingScreen } from "@/components/onboarding/OnboardingScreen";
import { Loader2 } from "lucide-react";

interface OnboardingGuardProps {
  children: ReactNode;
}

export function OnboardingGuard({ children }: OnboardingGuardProps) {
  const { loading, needsOnboarding } = useUserProfile();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (needsOnboarding) {
    return <OnboardingScreen />;
  }

  return <>{children}</>;
}
