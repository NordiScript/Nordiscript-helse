import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Check, Loader2, ShieldCheck, Key, Smartphone } from "lucide-react";
import { useVerification } from "@/hooks/useVerification";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { useHeader } from "@/contexts/HeaderContext";
import { usePersona } from "@/contexts/PersonaContext";
import { cn } from "@/lib/utils";

const SecuritySettings = () => {
  const { t } = useTranslation();
  const { setLeftContent } = useHeader();
  const { isVerified, simulateVerification, isSimulating } = useVerification();
  const { toast } = useToast();
  const { persona } = usePersona();
  const isStudent = persona === 'student';

  // Inject header content
  useEffect(() => {
    setLeftContent(
      <div>
        <h1 className={isStudent ? "text-lg font-semibold text-sidebar-foreground" : "text-lg font-semibold text-foreground"}>
          {t('settings.security.title')}
        </h1>
        <p className={isStudent ? "text-sm text-sidebar-foreground/70" : "text-sm text-muted-foreground"}>
          {t('settings.security.description')}
        </p>
      </div>
    );
    return () => setLeftContent(null);
  }, [t, setLeftContent, isStudent]);

  const handleStartVerification = () => {
    simulateVerification(undefined);
    toast({
      title: t('settings.security.verificationComplete'),
      description: t('settings.security.verificationCompleteDesc'),
    });
  };

  return (
    <div className="space-y-6">
      {/* Identity verification */}
      <div className="rounded-[5px] bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft overflow-hidden">
        <div className="p-6 border-b border-border/50 bg-gradient-to-r from-primary/5 to-transparent">
          <h2 className="text-lg font-semibold text-foreground">{t('settings.security.identityVerification')}</h2>
          <p className="text-sm text-muted-foreground">
            {t('settings.security.identityVerificationDesc')}
          </p>
        </div>
        <div className="p-6">
          {isVerified ? (
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-[5px] bg-gradient-to-br from-green-500/15 to-green-500/5 border border-green-500/10 flex items-center justify-center">
                <Check className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="font-medium text-foreground">{t('settings.security.verified')}</p>
                <p className="text-sm text-muted-foreground">
                  {t('settings.security.verifiedDesc')}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="w-12 h-12 rounded-[5px] bg-gradient-to-br from-amber-500/15 to-amber-500/5 border border-amber-500/10 flex items-center justify-center shrink-0">
                <ShieldCheck className="h-6 w-6 text-amber-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-foreground">{t('settings.security.notVerified')}</p>
                <p className="text-sm text-muted-foreground">
                  {t('settings.security.notVerifiedDesc')}
                </p>
              </div>
              <Button 
                onClick={handleStartVerification}
                disabled={isSimulating}
                className="gap-2"
              >
                {isSimulating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}
                {t('settings.security.startVerification')}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Password section */}
      <div className="rounded-[5px] bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft overflow-hidden">
        <div className="p-6 border-b border-border/50 bg-gradient-to-r from-primary/5 to-transparent">
          <h2 className="text-lg font-semibold text-foreground">{t('settings.security.password')}</h2>
          <p className="text-sm text-muted-foreground">{t('settings.security.changePassword')}</p>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-[5px] bg-gradient-to-br from-primary/15 to-primary/5 border border-primary/10 flex items-center justify-center">
              <Key className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-foreground">{t('settings.security.password')}</p>
              <p className="text-sm text-muted-foreground">{t('settings.security.lastChanged')}: {t('settings.security.unknown')}</p>
            </div>
            <Button variant="outline" className="border-primary/30 text-primary hover:bg-primary/10">{t('settings.security.changePasswordBtn')}</Button>
          </div>
        </div>
      </div>

      {/* Two-factor authentication */}
      <div className="rounded-[5px] bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft overflow-hidden">
        <div className="p-6 border-b border-border/50 bg-gradient-to-r from-primary/5 to-transparent">
          <h2 className="text-lg font-semibold text-foreground">{t('settings.security.twoFactor')}</h2>
          <p className="text-sm text-muted-foreground">{t('settings.security.twoFactorDesc')}</p>
        </div>
        <div className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-[5px] bg-gradient-to-br from-muted/50 to-muted/30 border border-border/50 flex items-center justify-center">
              <Smartphone className="h-6 w-6 text-muted-foreground" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-foreground">{t('settings.security.notEnabled')}</p>
              <p className="text-sm text-muted-foreground">
                {t('settings.security.protectAccount')}
              </p>
            </div>
            <Button variant="outline" disabled className="border-primary/50 text-primary/50">{t('settings.security.comingSoon')}</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecuritySettings;