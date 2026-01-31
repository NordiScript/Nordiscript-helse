import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface Language {
  id: string;
  code: string;
  name: string;
  native_name: string;
  flag: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

// Fallback languages in case database is not accessible
const FALLBACK_LANGUAGES: Language[] = [
  {
    id: 'fallback-no',
    code: 'no',
    name: 'Norwegian',
    native_name: 'Norsk',
    flag: '🇳🇴',
    is_active: true,
    sort_order: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'fallback-en',
    code: 'en',
    name: 'English',
    native_name: 'English',
    flag: '🇬🇧',
    is_active: true,
    sort_order: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'fallback-sv',
    code: 'sv',
    name: 'Swedish',
    native_name: 'Svenska',
    flag: '🇸🇪',
    is_active: true,
    sort_order: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const useLanguages = (includeInactive = false) => {
  return useQuery({
    queryKey: ['languages', includeInactive],
    queryFn: async () => {
      let query = supabase
        .from('languages')
        .select('*')
        .order('sort_order', { ascending: true });

      if (!includeInactive) {
        query = query.eq('is_active', true);
      }

      const { data, error } = await query;

      if (error) {
        console.warn('Failed to fetch languages from database, using fallback:', error);
        return FALLBACK_LANGUAGES;
      }

      return (data as Language[]) || FALLBACK_LANGUAGES;
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    gcTime: 1000 * 60 * 30, // Keep in cache for 30 minutes
  });
};

// For backwards compatibility - maps database format to old format
export const useLanguagesCompat = () => {
  const { data: languages, isLoading, error } = useLanguages();

  const compatLanguages = (languages || FALLBACK_LANGUAGES).map((lang) => ({
    code: lang.code,
    name: lang.name,
    nativeName: lang.native_name,
    flag: lang.flag,
  }));

  return {
    languages: compatLanguages,
    isLoading,
    error,
  };
};
