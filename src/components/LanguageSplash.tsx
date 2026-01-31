import { useState, useMemo } from 'react';
import { useLanguage, useHasSeenLanguageSplash } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';
import i18n from '@/lib/i18n';

export const LanguageSplash = () => {
  const { currentLanguage, changeLanguage, languages } = useLanguage();
  const { hasSeenSplash, markSplashAsSeen } = useHasSeenLanguageSplash();
  const [selectedLanguage, setSelectedLanguage] = useState(currentLanguage.code);
  const [isOpen, setIsOpen] = useState(!hasSeenSplash);

  // Get translations for the selected language dynamically
  const translations = useMemo(() => {
    const resources = i18n.getResourceBundle(selectedLanguage, 'translation');
    const splash = resources?.languageSplash || {};
    
    return {
      title: splash.title || 'Velg språk',
      subtitle: splash.subtitle || 'Choose your language',
      description: splash.description || 'Du kan endre dette senere i menyen',
      descriptionEn: splash.descriptionEn || 'You can change this later in the menu',
      continueButton: splash.continueButton || 'Continue',
    };
  }, [selectedLanguage]);

  const handleContinue = async () => {
    await changeLanguage(selectedLanguage);
    markSplashAsSeen();
    setIsOpen(false);
  };

  if (hasSeenSplash) return null;

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent 
        className="sm:max-w-md bg-card/95 backdrop-blur-xl border-primary/15"
        hideCloseButton
      >
        <DialogHeader className="text-center space-y-3">
          <DialogTitle className="text-2xl font-bold">
            🌍 {translations.title} / {translations.subtitle}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {translations.description}
            <br />
            <span className="text-muted-foreground/70">{translations.descriptionEn}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 py-4">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => setSelectedLanguage(lang.code)}
              className={cn(
                "flex items-center gap-4 p-4 rounded-xl border-2 transition-all duration-200",
                "hover:border-primary/40 hover:bg-primary/5",
                selectedLanguage === lang.code
                  ? "border-primary bg-primary/10"
                  : "border-primary/10 bg-transparent"
              )}
            >
              <span className="text-3xl">{lang.flag}</span>
              <div className="flex-1 text-left">
                <p className="font-semibold text-foreground">{lang.nativeName}</p>
                <p className="text-sm text-muted-foreground">{lang.name}</p>
              </div>
              {selectedLanguage === lang.code && (
                <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                  <Check className="h-4 w-4 text-primary-foreground" />
                </div>
              )}
            </button>
          ))}
        </div>

        <Button 
          onClick={handleContinue} 
          className="w-full glow-button py-6 text-lg"
        >
          {translations.continueButton}
        </Button>
      </DialogContent>
    </Dialog>
  );
};
