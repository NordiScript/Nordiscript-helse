import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useUserProfile } from '@/hooks/useUserProfile';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export type TutorialStep = {
  target: string;
  contentKey: string;
  page: string;
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'center';
  disableBeacon?: boolean;
};

interface TutorialContextType {
  isRunning: boolean;
  currentStep: number;
  totalSteps: number;
  steps: TutorialStep[];
  startTutorial: () => void;
  endTutorial: (completed?: boolean) => void;
  nextStep: () => void;
  skipTutorial: () => void;
  hasCompletedTutorial: boolean;
  isLoading: boolean;
}

const TutorialContext = createContext<TutorialContextType | undefined>(undefined);

// Get tutorial steps (persona-agnostic, content comes from i18n)
const getTutorialSteps = (persona: string | null, basePath: string): TutorialStep[] => {
  const personaKey = persona || 'helse';
  
  return [
    {
      target: '[data-tutorial="dashboard-overview"]',
      contentKey: `tutorial.dashboard.${personaKey}`,
      page: basePath,
      placement: 'center',
      disableBeacon: true,
    },
    {
      target: '[data-tutorial="new-session-button"]',
      contentKey: `tutorial.newSession.${personaKey}`,
      page: `${basePath}/new`,
      placement: 'bottom',
      disableBeacon: true,
    },
    {
      target: '[data-tutorial="result-tabs"]',
      contentKey: `tutorial.sessionView.${personaKey}`,
      page: `${basePath}/new`,
      placement: 'top',
      disableBeacon: true,
    },
    {
      target: '[data-tutorial="archive-list"]',
      contentKey: 'tutorial.archive',
      page: `${basePath}/archive`,
      placement: 'center',
      disableBeacon: true,
    },
  ];
};

export function TutorialProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { profile, refetchProfile } = useUserProfile();
  
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [hasCompletedTutorial, setHasCompletedTutorial] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  
  // Determine base path
  const basePath = React.useMemo(() => {
    const match = location.pathname.match(/^\/(helse|student|field|business)\/dashboard/);
    if (match) return `/${match[1]}/dashboard`;
    return '/dashboard';
  }, [location.pathname]);
  
  const steps = React.useMemo(() => 
    getTutorialSteps(profile?.persona || null, basePath),
    [profile?.persona, basePath]
  );
  
  // Check tutorial completion status
  useEffect(() => {
    const checkTutorialStatus = async () => {
      if (!user) {
        setIsLoading(false);
        return;
      }
      
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('has_completed_tutorial')
          .eq('user_id', user.id)
          .single();
        
        if (!error && data) {
          setHasCompletedTutorial(data.has_completed_tutorial ?? false);
        }
      } catch (error) {
        console.error('Error checking tutorial status:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    checkTutorialStatus();
  }, [user]);
  
  // Auto-start tutorial for first-time users
  useEffect(() => {
    if (!isLoading && !hasCompletedTutorial && profile?.persona && !isRunning) {
      // Small delay to ensure page is loaded
      const timer = setTimeout(() => {
        startTutorial();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [isLoading, hasCompletedTutorial, profile?.persona]);
  
  // Handle navigation when step changes
  useEffect(() => {
    if (isRunning && steps[currentStep]) {
      const targetPage = steps[currentStep].page;
      if (location.pathname !== targetPage) {
        navigate(targetPage);
      }
    }
  }, [currentStep, isRunning, steps, location.pathname, navigate]);
  
  const startTutorial = useCallback(() => {
    setCurrentStep(0);
    setIsRunning(true);
    // Navigate to first step's page
    if (steps[0]) {
      navigate(steps[0].page);
    }
  }, [navigate, steps]);
  
  const endTutorial = useCallback(async (completed = true) => {
    setIsRunning(false);
    setCurrentStep(0);
    
    if (completed && user) {
      try {
        await supabase
          .from('profiles')
          .update({ has_completed_tutorial: true })
          .eq('user_id', user.id);
        
        setHasCompletedTutorial(true);
        refetchProfile();
        
        // Navigate back to dashboard
        navigate(basePath);
      } catch (error) {
        console.error('Error updating tutorial status:', error);
      }
    }
  }, [user, basePath, navigate, refetchProfile]);
  
  const nextStep = useCallback(() => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      endTutorial(true);
    }
  }, [currentStep, steps.length, endTutorial]);
  
  const skipTutorial = useCallback(() => {
    endTutorial(true);
  }, [endTutorial]);
  
  return (
    <TutorialContext.Provider
      value={{
        isRunning,
        currentStep,
        totalSteps: steps.length,
        steps,
        startTutorial,
        endTutorial,
        nextStep,
        skipTutorial,
        hasCompletedTutorial,
        isLoading,
      }}
    >
      {children}
    </TutorialContext.Provider>
  );
}

export function useTutorial() {
  const context = useContext(TutorialContext);
  if (context === undefined) {
    throw new Error('useTutorial must be used within a TutorialProvider');
  }
  return context;
}