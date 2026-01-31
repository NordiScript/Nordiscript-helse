import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Monitor, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { useHeader } from "@/contexts/HeaderContext";
import { usePersona } from "@/contexts/PersonaContext";

type Theme = "light" | "dark" | "system";

const AppearanceSettings = () => {
  const { t } = useTranslation();
  const { setLeftContent } = useHeader();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const { persona } = usePersona();
  const isStudent = persona === 'student';

  // Inject header content
  useEffect(() => {
    setLeftContent(
      <div>
        <h1 className={isStudent ? "text-lg font-semibold text-sidebar-foreground" : "text-lg font-semibold text-foreground"}>
          {t('settings.appearance.title')}
        </h1>
        <p className={isStudent ? "text-sm text-sidebar-foreground/70" : "text-sm text-muted-foreground"}>
          {t('settings.appearance.description')}
        </p>
      </div>
    );
    return () => setLeftContent(null);
  }, [t, setLeftContent, isStudent]);

  const themes: { id: Theme; icon: React.ElementType; label: string; description: string }[] = [
    {
      id: "light",
      icon: Sun,
      label: t('settings.appearance.light'),
      description: t('settings.appearance.lightDesc'),
    },
    {
      id: "dark",
      icon: Moon,
      label: t('settings.appearance.dark'),
      description: t('settings.appearance.darkDesc'),
    },
    {
      id: "system",
      icon: Monitor,
      label: t('settings.appearance.system'),
      description: t('settings.appearance.systemDesc'),
    },
  ];

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const resolvedThemeLabel = resolvedTheme === "dark" ? t('settings.appearance.dark').toLowerCase() : t('settings.appearance.light').toLowerCase();

  return (
    <div className="space-y-6">
      {/* Theme selection */}
      <div className="rounded-[5px] bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft overflow-hidden">
        <div className="p-6 border-b border-border/50 bg-gradient-to-r from-primary/5 to-transparent">
          <h2 className="text-lg font-semibold text-foreground">{t('settings.appearance.theme')}</h2>
          <p className="text-sm text-muted-foreground">{t('settings.appearance.themeDesc')}</p>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {themes.map((themeOption) => (
              <button
                key={themeOption.id}
                onClick={() => setTheme(themeOption.id)}
                className={cn(
                  "relative p-4 rounded-[5px] border-2 text-left transition-all",
                  theme === themeOption.id
                    ? "border-primary bg-primary/5"
                    : "border-border/50 hover:border-primary/30 hover:bg-muted/30"
                )}
              >
                {theme === themeOption.id && (
                  <div className="absolute top-3 right-3 w-5 h-5 rounded-md bg-primary flex items-center justify-center">
                    <Check className="h-3 w-3 text-primary-foreground" />
                  </div>
                )}
                <div className="w-10 h-10 rounded-md bg-gradient-to-br from-primary/15 to-primary/5 border border-primary/10 flex items-center justify-center mb-3">
                  <themeOption.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-medium text-foreground">{themeOption.label}</h3>
                <p className="text-sm text-muted-foreground mt-1">{themeOption.description}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Preview */}
      <div className="rounded-[5px] bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft overflow-hidden">
        <div className="p-6 border-b border-border/50 bg-gradient-to-r from-primary/5 to-transparent">
          <h2 className="text-lg font-semibold text-foreground">{t('settings.appearance.preview')}</h2>
          <p className="text-sm text-muted-foreground">
            {t('settings.appearance.currentTheme')}: <span className="font-medium text-foreground">{resolvedTheme === "dark" ? t('settings.appearance.dark') : t('settings.appearance.light')}</span>
          </p>
        </div>
        <div className="p-6">
          <div className="rounded-[5px] border border-border/50 overflow-hidden">
            {/* Mock interface */}
            <div className="h-8 bg-muted/50 border-b border-border/50 flex items-center px-3 gap-2">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-yellow-400" />
              <div className="w-3 h-3 rounded-full bg-green-400" />
            </div>
            <div className="flex">
              <div className="w-16 bg-muted/30 border-r border-border/50 p-2 space-y-2">
                <div className="w-full h-8 rounded bg-primary/20" />
                <div className="w-full h-8 rounded bg-muted" />
                <div className="w-full h-8 rounded bg-muted" />
              </div>
              <div className="flex-1 p-4">
                <div className="w-32 h-4 rounded bg-muted mb-2" />
                <div className="w-full h-3 rounded bg-muted/50 mb-1" />
                <div className="w-3/4 h-3 rounded bg-muted/50" />
              </div>
            </div>
          </div>
          <p className="text-sm text-muted-foreground text-center mt-4">
            {theme === "system" 
              ? t('settings.appearance.themeFollowsSystem')
              : t('settings.appearance.usingTheme', { theme: resolvedThemeLabel })
            }
          </p>
        </div>
      </div>
    </div>
  );
};

export default AppearanceSettings;