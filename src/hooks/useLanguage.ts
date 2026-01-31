import { useTranslation } from 'react-i18next';
import { useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useLanguagesCompat } from '@/hooks/useLanguages';

export const useLanguage = () => {
  const { i18n } = useTranslation();
  const { user } = useAuth();
  const { languages: dbLanguages, isLoading } = useLanguagesCompat();

  // Sync language from localStorage / profile on mount
  useEffect(() => {
    const syncLanguage = async () => {
      // 1) Always prefer localStorage if present (works for logged-out users too)
      const stored = localStorage.getItem('preferred_language');
      if (stored && stored !== i18n.language) {
        await i18n.changeLanguage(stored);
      }

      // 2) If logged in, try to sync from profile (may be blocked by RLS)
      if (!user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('preferred_language')
        .eq('id', user.id)
        .maybeSingle();

      if (profile?.preferred_language && profile.preferred_language !== i18n.language) {
        await i18n.changeLanguage(profile.preferred_language);
        localStorage.setItem('preferred_language', profile.preferred_language);
      }
    };

    void syncLanguage();
  }, [user, i18n]);

  const changeLanguage = useCallback(
    async (languageCode: string) => {
      // Update i18next (also saves to localStorage via detector)
      await i18n.changeLanguage(languageCode);

      // Also save to localStorage explicitly
      localStorage.setItem('preferred_language', languageCode);

      // Update profile if user is logged in
      if (user) {
        await supabase
          .from('profiles')
          .update({ preferred_language: languageCode })
          .eq('user_id', user.id);
      }
    },
    [i18n, user]
  );

  const currentLanguage = useMemo(() => {
    const found = dbLanguages.find(l => l.code === i18n.language);
    return found || dbLanguages[0] || { code: 'no', name: 'Norwegian', nativeName: 'Norsk', flag: '🇳🇴' };
  }, [dbLanguages, i18n.language]);

  return {
    currentLanguage,
    changeLanguage,
    languages: dbLanguages,
    isReady: i18n.isInitialized && !isLoading,
  };
};

export const useHasSeenLanguageSplash = () => {
  const hasSeenSplash = localStorage.getItem('has_seen_language_splash') === 'true';
  
  const markSplashAsSeen = () => {
    localStorage.setItem('has_seen_language_splash', 'true');
  };
  
  return { hasSeenSplash, markSplashAsSeen };
};
