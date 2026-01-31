import { useState, useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import { Bell, Mail, MessageSquare, Calendar } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useHeader } from "@/contexts/HeaderContext";
import { usePersona } from "@/contexts/PersonaContext";

interface NotificationSetting {
  id: string;
  icon: React.ElementType;
  titleKey: string;
  descKey: string;
  email: boolean;
  push: boolean;
}

const NotificationSettings = () => {
  const { t } = useTranslation();
  const { setLeftContent } = useHeader();
  const { persona } = usePersona();
  const isStudent = persona === 'student';

  // Inject header content
  useEffect(() => {
    setLeftContent(
      <div>
        <h1 className={isStudent ? "text-lg font-semibold text-sidebar-foreground" : "text-lg font-semibold text-foreground"}>
          {t('settings.notifications.title')}
        </h1>
        <p className={isStudent ? "text-sm text-sidebar-foreground/70" : "text-sm text-muted-foreground"}>
          {t('settings.notifications.description')}
        </p>
      </div>
    );
    return () => setLeftContent(null);
  }, [t, setLeftContent, isStudent]);

  const [settings, setSettings] = useState<NotificationSetting[]>([
    {
      id: "consultations",
      icon: MessageSquare,
      titleKey: "settings.notifications.consultations",
      descKey: "settings.notifications.consultationsDesc",
      email: true,
      push: true,
    },
    {
      id: "reminders",
      icon: Calendar,
      titleKey: "settings.notifications.reminders",
      descKey: "settings.notifications.remindersDesc",
      email: true,
      push: false,
    },
    {
      id: "updates",
      icon: Bell,
      titleKey: "settings.notifications.productUpdates",
      descKey: "settings.notifications.productUpdatesDesc",
      email: false,
      push: false,
    },
    {
      id: "marketing",
      icon: Mail,
      titleKey: "settings.notifications.marketing",
      descKey: "settings.notifications.marketingDesc",
      email: false,
      push: false,
    },
  ]);

  const toggleSetting = (id: string, type: "email" | "push") => {
    setSettings((prev) =>
      prev.map((setting) =>
        setting.id === id
          ? { ...setting, [type]: !setting[type] }
          : setting
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Notification preferences */}
      <div className="rounded-md bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft overflow-hidden">
        <div className="p-6 border-b border-border/50 bg-gradient-to-r from-primary/5 to-transparent">
          <h2 className="text-lg font-semibold text-foreground">{t('settings.notifications.notificationSettings')}</h2>
          <p className="text-sm text-muted-foreground">{t('settings.notifications.chooseHow')}</p>
        </div>
        <div className="divide-y divide-border/50">
          {/* Header */}
          <div className="p-4 grid grid-cols-[1fr_80px_80px] gap-4 text-sm font-medium text-muted-foreground">
            <div>{t('settings.notifications.type')}</div>
            <div className="text-center">{t('settings.notifications.email')}</div>
            <div className="text-center">{t('settings.notifications.push')}</div>
          </div>
          
          {/* Settings */}
          {settings.map((setting) => (
            <div
              key={setting.id}
              className="p-4 grid grid-cols-[1fr_80px_80px] gap-4 items-center hover:bg-muted/30 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-md bg-gradient-to-br from-primary/15 to-primary/5 border border-primary/10 flex items-center justify-center shrink-0">
                  <setting.icon className="h-5 w-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{t(setting.titleKey)}</p>
                  <p className="text-sm text-muted-foreground truncate">{t(setting.descKey)}</p>
                </div>
              </div>
              <div className="flex justify-center">
                <Switch
                  checked={setting.email}
                  onCheckedChange={() => toggleSetting(setting.id, "email")}
                />
              </div>
              <div className="flex justify-center">
                <Switch
                  checked={setting.push}
                  onCheckedChange={() => toggleSetting(setting.id, "push")}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Info card */}
      <div className="rounded-md bg-primary/5 border border-primary/10 p-6">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
            <Bell className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="font-medium text-foreground">{t('settings.notifications.pushNotifications')}</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {t('settings.notifications.pushNotAvailable')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationSettings;