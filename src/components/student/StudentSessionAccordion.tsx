import { useTranslation } from "react-i18next";
import { BookOpen, Users, UsersRound, Brain, BookText, CheckCircle, Layers } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  LectureNotesTab,
  GroupWorkTab,
  StudyGroupTab,
  StudyTechniqueTab,
  GlossaryTab,
  FlashcardsTab,
  StudentCompletionTab,
} from "@/components/student/tabs";
import { TranscriptionFlyBanner } from "./TranscriptionFlyBanner";
import { cn } from "@/lib/utils";
import { StudentSessionNavigationProps } from "./StudentSessionNavigation";

export const StudentSessionAccordion = ({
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

  const sections = [
    {
      id: "lectureNotes",
      icon: BookOpen,
      label: t("student.tabs.lectureNotes"),
      hasContent: hasLectureNotesContent,
      content: <LectureNotesTab {...lectureNotesProps} />,
    },
    {
      id: "glossary",
      icon: BookText,
      label: t("student.tabs.glossary"),
      hasContent: hasGlossaryContent,
      content: <GlossaryTab {...glossaryProps} />,
    },
    {
      id: "groupWork",
      icon: Users,
      label: t("student.tabs.groupWork"),
      hasContent: hasGroupWorkContent,
      content: <GroupWorkTab {...groupWorkProps} />,
    },
    {
      id: "studyGroup",
      icon: UsersRound,
      label: t("student.tabs.studyGroup"),
      hasContent: hasStudyGroupContent,
      content: <StudyGroupTab {...studyGroupProps} />,
    },
    {
      id: "studyTechnique",
      icon: Brain,
      label: t("student.tabs.studyTechnique"),
      hasContent: hasStudyTechniqueContent,
      content: <StudyTechniqueTab {...studyTechniqueProps} />,
    },
    {
      id: "flashcards",
      icon: Layers,
      label: t("student.tabs.flashcards"),
      hasContent: hasFlashcardsContent,
      content: <FlashcardsTab {...flashcardsProps} />,
    },
    {
      id: "completion",
      icon: CheckCircle,
      label: t("student.tabs.completion"),
      hasContent: false,
      content: <StudentCompletionTab {...completionProps} />,
    },
  ];

  return (
    <div className="flex flex-col flex-1 overflow-auto">
      <TranscriptionFlyBanner isActive={isTranscribing || false} />
      <Accordion 
        type="single" 
        collapsible 
        value={activeTab}
        onValueChange={(value) => setActiveTab(value || "")}
        className="flex-1 flex flex-col"
      >
        {sections.map((section) => {
          const Icon = section.icon;
          const isDisabled = areTabsDisabled;
          
          return (
            <AccordionItem 
              key={section.id} 
              value={section.id}
              disabled={isDisabled}
              className="border-b border-border/50"
            >
              <AccordionTrigger
                disabled={isDisabled}
                className={cn(
                  "px-4 py-3 hover:no-underline transition-all",
                  isDisabled && "opacity-50 cursor-not-allowed",
                  section.hasContent 
                    ? "bg-primary text-primary-foreground hover:bg-primary/90" 
                    : "bg-card hover:bg-muted/60",
                  activeTab === section.id && !section.hasContent && "bg-primary/10 text-primary"
                )}
              >
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  <span>{section.label}</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="p-0">
                <div className="min-h-[300px] max-h-[60vh] overflow-auto">
                  {section.content}
                </div>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </div>
  );
};
