import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import type { PersonaType } from '@/contexts/PersonaContext';

export interface UserProfile {
  id: string;
  user_id: string;
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
  job_title: string | null;
  organization_id: string | null;
  persona: PersonaType;
  occupation: string | null;
  has_completed_tutorial: boolean;
}

interface Organization {
  id: string;
  name: string;
  default_professional_plan_id: string | null;
  default_persona: string | null;
}

export interface OccupationType {
  id: string;
  persona: string;
  occupation_key: string;
  display_name_no: string;
  display_name_en: string;
  ai_prompt_context: string | null;
  sort_order: number;
  is_active: boolean;
}

export function useUserProfile() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    if (!user) {
      setProfile(null);
      setOrganization(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (error) {
      console.error('Error fetching profile:', error);
      // Fallback to auth metadata if profile not found
      setProfile({
        id: user.id,
        user_id: user.id,
        full_name: user.user_metadata?.full_name || null,
        email: user.email || null,
        avatar_url: null,
        job_title: null,
        organization_id: null,
        persona: null,
        occupation: null,
        has_completed_tutorial: false,
      });
      setOrganization(null);
    } else {
      setProfile({
        ...data,
        persona: data.persona as PersonaType,
        has_completed_tutorial: data.has_completed_tutorial ?? false,
      });
      
      // Fetch organization if profile has organization_id
      if (data?.organization_id) {
        const { data: orgData, error: orgError } = await supabase
          .from('organizations')
          .select('id, name, default_professional_plan_id, default_persona')
          .eq('id', data.organization_id)
          .single();
        
        if (!orgError && orgData) {
          setOrganization(orgData);
        }
      }
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfile = useCallback(async (updates: Partial<Pick<UserProfile, 'persona' | 'occupation'>>) => {
    if (!user || !profile) return { error: 'No user or profile' };

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('user_id', user.id);

    if (!error) {
      setProfile(prev => prev ? { ...prev, ...updates } : null);
    }

    return { error };
  }, [user, profile]);

  // Check if user needs onboarding
  const needsOnboarding = profile && (!profile.persona || !profile.occupation);

  // Get display name with fallbacks
  const displayName = profile?.full_name || profile?.email?.split('@')[0] || t('common.user');
  const organizationName = organization?.name || null;

  return { 
    profile, 
    organization, 
    loading, 
    displayName, 
    organizationName,
    needsOnboarding,
    updateProfile,
    refetchProfile: fetchProfile,
  };
}
// Occupation types are no longer used - student persona only