import React from 'react';
import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTutorial } from '@/contexts/TutorialContext';
import { usePersona } from '@/contexts/PersonaContext';
import { cn } from '@/lib/utils';

interface TutorialButtonProps {
  collapsed?: boolean;
}

export function TutorialButton({ collapsed = false }: TutorialButtonProps) {
  const { t } = useTranslation();
  const { startTutorial, isRunning } = useTutorial();
  const { persona } = usePersona();
  const isStudent = persona === 'student';
  
  if (isRunning) return null;
  
  return (
    <button
      onClick={startTutorial}
      className={cn(
        "flex items-center gap-2.5 px-2.5 py-2 rounded-[5px] transition-all duration-200 w-full",
        isStudent 
          ? "text-[#A8C0B8] hover:bg-[#24383A]/60 hover:text-[#D8ECE4]"
          : "text-foreground/70 hover:bg-primary/10 hover:text-foreground"
      )}
    >
      <Sparkles className="h-4 w-4 shrink-0" />
      {!collapsed && <span className="font-medium text-sm">{t('sidebar.showGuide')}</span>}
    </button>
  );
}
