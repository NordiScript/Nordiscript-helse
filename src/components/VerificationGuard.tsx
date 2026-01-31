import { ReactNode } from "react";
import { useVerification } from "@/hooks/useVerification";
import { ShieldAlert, ShieldCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface VerificationGuardProps {
  children: ReactNode;
}

export function VerificationGuard({ children }: VerificationGuardProps) {
  const { hasAccess, isLoading, isVerified, isAdmin, simulateVerification, isSimulating } = useVerification();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="max-w-md text-center space-y-6 p-8">
          <div className="mx-auto w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
            <ShieldAlert className="h-8 w-8 text-destructive" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-foreground">Tilgang nektet</h2>
            <p className="text-muted-foreground">
              Du må verifisere din identitet med BankID eller lignende for å gjøre transkripsjoner eller få tilgang til arkiv.
            </p>
          </div>
          <div className="pt-4">
            <Button
              onClick={() => simulateVerification(undefined)}
              disabled={isSimulating}
              className="gap-2"
            >
              {isSimulating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              Start verifisering
            </Button>
            <p className="text-xs text-muted-foreground mt-3">
              (Simulerer BankID-verifisering for testing)
            </p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
