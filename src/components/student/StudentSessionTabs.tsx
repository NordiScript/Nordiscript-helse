import { useTranslation } from "react-i18next";
import { BookOpen, Users, UsersRound, Brain, BookText, Layers } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  LectureNotesTab,
  GroupWorkTab,
  StudyGroupTab,
  StudyTechniqueTab,
  GlossaryTab,
  FlashcardsTab,
} from "@/components/student/tabs";
import { TranscriptionFlyBanner } from "./TranscriptionFlyBanner";
import { cn } from "@/lib/utils";
import { StudentSessionNavigationProps } from "./StudentSessionNavigation";
import { usePersona } from "@/contexts/PersonaContext";
import { useState, useEffect } from "react";

export const StudentSessionTabs = ({
  activeTab,
  setActiveTab,
  areTabsDisabled,
  hasLectureNotesContent,
  hasGroupWorkContent,
  hasStudyGroupContent,
  hasStudyTechniqueContent,
  hasGlossaryContent,
  hasFlashcardsContent,
  lectureNotesProps,
  groupWorkProps,
  studyGroupProps,
  studyTechniqueProps,
  glossaryProps,
  flashcardsProps,
  completionProps,
  isTranscribing,
}: StudentSessionNavigationProps) => {
  const { t } = useTranslation();
  const { persona } = usePersona();
  const isStudent = persona === 'student';
  
  // Track if we're in compact/tablet mode (icons only)
  const [isCompact, setIsCompact] = useState(false);
  
  useEffect(() => {
    const checkSize = () => {
      // Compact mode on tablet (< 1024px) but not mobile (handled by accordion)
      setIsCompact(window.innerWidth < 1024 && window.innerWidth >= 768);
    };
    checkSize();
    window.addEventListener('resize', checkSize);
    return () => window.removeEventListener('resize', checkSize);
  }, []);

  // Helper for student tab styling - now takes tabValue to determine if it's the active tab
  const getTabClass = (hasContent: boolean, tabValue: string) => {
    const isActive = activeTab === tabValue;
    
    if (!isStudent) {
      return cn(
        "flex-1 gap-2 px-4 py-3 rounded-none border-b-[3px] border-r border-r-border/40 hover:text-foreground/80 hover:bg-muted/60 transition-all",
        isActive 
          ? "border-b-primary shadow-none" 
          : "border-b-transparent",
        hasContent 
          ? cn(
              "bg-primary text-primary-foreground hover:bg-primary/90",
              isActive && "bg-primary text-primary-foreground"
            )
          : cn(
              "text-muted-foreground",
              isActive && "text-primary bg-primary/10"
            )
      );
    }
    
    // Student persona styling - glassy teal-green for active state
    // Active tabs (clicked/selected) should always be clearly visible
    const baseClasses = cn(
      "flex-1 gap-2 rounded-none border-b-[3px] border-r border-r-border/40 transition-all",
      isCompact ? "px-2 py-3" : "px-4 py-3"
    );
    
    if (hasContent) {
      // Tabs with generated content - always have teal background
      return cn(
        baseClasses,
        "!bg-[hsl(168,42%,36%,0.12)] text-[#1A3D2E] hover:opacity-90",
        isActive 
          ? "!bg-[hsl(168,42%,36%,0.35)] backdrop-blur-sm !border-b-[hsl(168,42%,36%)] font-semibold"
          : "!border-b-[hsl(168,42%,36%)]"
      );
    }
    
    // Tabs without content - show clear active indicator when selected
    return cn(
      baseClasses,
      isActive
        ? "!bg-[hsl(168,42%,36%,0.18)] backdrop-blur-sm !border-b-[hsl(168,42%,36%)] text-[#1A3D2E] font-medium"
        : "bg-muted/30 text-muted-foreground border-b-transparent hover:bg-muted/50 hover:text-foreground"
    );
  };

  // Tab configuration for cleaner rendering
  const tabs = [
    { value: "lectureNotes", icon: BookOpen, labelKey: "student.tabs.lectureNotes", hasContent: hasLectureNotesContent },
    { value: "glossary", icon: BookText, labelKey: "student.tabs.glossary", hasContent: hasGlossaryContent },
    { value: "groupWork", icon: Users, labelKey: "student.tabs.groupWork", hasContent: hasGroupWorkContent },
    { value: "studyGroup", icon: UsersRound, labelKey: "student.tabs.studyGroup", hasContent: hasStudyGroupContent },
    { value: "studyTechnique", icon: Brain, labelKey: "student.tabs.studyTechnique", hasContent: hasStudyTechniqueContent },
    { value: "flashcards", icon: Layers, labelKey: "student.tabs.flashcards", hasContent: hasFlashcardsContent },
  ];

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col">
      {/* Fly banner when transcription is active */}
      <TranscriptionFlyBanner isActive={isTranscribing || false} />
      
      <div className="border-b border-border/70 bg-muted/40">
        <TooltipProvider delayDuration={100}>
          <TabsList className="h-auto p-0 bg-transparent rounded-none gap-0 w-full flex">
            {tabs.map(({ value, icon: Icon, labelKey, hasContent }) => (
              <Tooltip key={value}>
                <TooltipTrigger asChild>
                  <TabsTrigger 
                    value={value}
                    disabled={areTabsDisabled}
                    className={cn(
                      getTabClass(hasContent, value),
                      areTabsDisabled && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {/* Show label only on desktop, hide on tablet */}
                    <span className={cn(isCompact && "sr-only")}>{t(labelKey)}</span>
                  </TabsTrigger>
                </TooltipTrigger>
                {/* Tooltip only shows on compact/tablet mode */}
                {isCompact && (
                  <TooltipContent side="bottom" className="text-xs">
                    {t(labelKey)}
                  </TooltipContent>
                )}
              </Tooltip>
            ))}
          </TabsList>
        </TooltipProvider>
      </div>

      <TabsContent value="lectureNotes" forceMount className={cn("m-0", activeTab !== "lectureNotes" && "hidden")}>
        <LectureNotesTab {...lectureNotesProps} />
      </TabsContent>

      <TabsContent value="groupWork" forceMount className={cn("m-0", activeTab !== "groupWork" && "hidden")}>
        <GroupWorkTab {...groupWorkProps} />
      </TabsContent>

      <TabsContent value="studyGroup" forceMount className={cn("m-0", activeTab !== "studyGroup" && "hidden")}>
        <StudyGroupTab {...studyGroupProps} />
      </TabsContent>

      <TabsContent value="studyTechnique" forceMount className={cn("m-0", activeTab !== "studyTechnique" && "hidden")}>
        <StudyTechniqueTab {...studyTechniqueProps} />
      </TabsContent>

      <TabsContent value="glossary" forceMount className={cn("m-0", activeTab !== "glossary" && "hidden")}>
        <GlossaryTab {...glossaryProps} />
      </TabsContent>

      <TabsContent value="flashcards" forceMount className={cn("m-0", activeTab !== "flashcards" && "hidden")}>
        <FlashcardsTab {...flashcardsProps} />
      </TabsContent>

    </Tabs>
  );
};
