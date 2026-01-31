import { Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

const SettingsLayout = () => {
  const { t } = useTranslation();
  const location = useLocation();
  
  // Map route paths to translation keys
  const getPageLabel = () => {
    const path = location.pathname;
    if (path.includes('/settings/profile')) return t('settings.pages.profile');
    if (path.includes('/settings/security')) return t('settings.pages.security');
    if (path.includes('/settings/notifications')) return t('settings.pages.notifications');
    if (path.includes('/settings/appearance')) return t('settings.pages.appearance');
    if (path.includes('/settings/subscription')) return t('settings.pages.subscription');
    if (path.includes('/settings/organization')) return t('settings.pages.organization');
    if (path.includes('/settings/support')) return t('settings.pages.support');
    // Index route (ends with /settings) shows profile page
    if (path.endsWith('/settings')) return t('settings.pages.profile');
    return null;
  };

  const pageLabel = getPageLabel();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          {t('settings.title')}{pageLabel ? ` - ${pageLabel}` : ''}
        </h1>
        <p className="text-muted-foreground">{t('settings.subtitle')}</p>
      </div>

      {/* Main content - full width since only one settings page remains */}
      <Outlet />
    </div>
  );
};

export default SettingsLayout;