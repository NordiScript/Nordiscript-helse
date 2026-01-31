import { useState } from "react";
import { CheckCircle2, Circle, BookOpen, Users, Brain, BookText, Save, CheckCircle, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { useStudentButtonStyles } from "@/hooks/useStudentButtonStyles";

interface StudentCompletionTabProps {
  hasLectureNotes: boolean;
  hasGroupWork: boolean;
  hasStudyGroup: boolean;
  hasStudyTechnique: boolean;
  hasGlossary: boolean;
  lectureNotesCopied: boolean;
  lectureNotesPrinted: boolean;
  lectureNotesEdited: boolean;
  groupWorkCopied: boolean;
  groupWorkPrinted: boolean;
  groupWorkEdited: boolean;
  studyGroupCopied: boolean;
  studyGroupPrinted: boolean;
  studyGroupEdited: boolean;
  studyTechniqueCopied: boolean;
  studyTechniquePrinted: boolean;
  studyTechniqueEdited: boolean;
  glossaryCopied: boolean;
  glossaryPrinted: boolean;
  glossaryEdited: boolean;
  isCompleting: boolean;
  isSaving: boolean;
  onEndSession: () => void;
  onSaveForLater: () => void;
}

export function StudentCompletionTab({
  hasLectureNotes,
  hasGroupWork,
  hasStudyGroup,
  hasStudyTechnique,
  hasGlossary,
  lectureNotesCopied,
  lectureNotesPrinted,
  lectureNotesEdited,
  groupWorkCopied,
  groupWorkPrinted,
  groupWorkEdited,
  studyGroupCopied,
  studyGroupPrinted,
  studyGroupEdited,
  studyTechniqueCopied,
  studyTechniquePrinted,
  studyTechniqueEdited,
  glossaryCopied,
  glossaryPrinted,
  glossaryEdited,
  isCompleting,
  isSaving,
  onEndSession,
  onSaveForLater,
}: StudentCompletionTabProps) {
  const { t } = useTranslation();
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const buttonStyles = useStudentButtonStyles();

  const items = [
    {
      key: "lectureNotes",
      label: t("student.tabs.lectureNotes"),
      icon: BookOpen,
      generated: hasLectureNotes,
      copied: lectureNotesCopied,
      printed: lectureNotesPrinted,
      edited: lectureNotesEdited,
    },
    {
      key: "groupWork",
      label: t("student.tabs.groupWork"),
      icon: Users,
      generated: hasGroupWork,
      copied: groupWorkCopied,
      printed: groupWorkPrinted,
      edited: groupWorkEdited,
    },
    {
      key: "studyGroup",
      label: t("student.tabs.studyGroup"),
      icon: GraduationCap,
      generated: hasStudyGroup,
      copied: studyGroupCopied,
      printed: studyGroupPrinted,
      edited: studyGroupEdited,
    },
    {
      key: "studyTechnique",
      label: t("student.tabs.studyTechnique"),
      icon: Brain,
      generated: hasStudyTechnique,
      copied: studyTechniqueCopied,
      printed: studyTechniquePrinted,
      edited: studyTechniqueEdited,
    },
    {
      key: "glossary",
      label: t("student.tabs.glossary"),
      icon: BookText,
      generated: hasGlossary,
      copied: glossaryCopied,
      printed: glossaryPrinted,
      edited: glossaryEdited,
    },
  ];

  const hasAnyContent = hasLectureNotes || hasGroupWork || hasStudyGroup || hasStudyTechnique || hasGlossary;
  const completedCount = items.filter(item => item.generated).length;
  const totalCount = items.length;
  const progressPercent = (completedCount / totalCount) * 100;

  const handleEndClick = () => {
    setShowConfirmDialog(true);
  };

  const handleConfirmEnd = () => {
    setShowConfirmDialog(false);
    onEndSession();
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 p-4 overflow-y-auto bg-card">
        <div className="max-w-lg mx-auto space-y-4">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{t("student.completion.progress")}</span>
              <span className="font-medium text-foreground">{t("student.completion.progressCount", { completed: completedCount, total: totalCount })}</span>
            </div>
            <Progress value={progressPercent} className="h-2 rounded-sm" />
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-semibold text-foreground">
              {t("student.completion.summaryTitle")}
            </h3>
            <ul className="space-y-1">
              {items.map((item) => (
                <li key={item.key} className="py-1">
                  <div className="flex items-center gap-2">
                    {item.generated ? (
                      <CheckCircle2 className="h-4 w-4 text-success flex-shrink-0" />
                    ) : (
                      <Circle className="h-4 w-4 text-muted-foreground/40 flex-shrink-0" />
                    )}
                    <div className="flex items-center gap-2">
                      <item.icon className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className={cn(
                        "text-sm font-medium",
                        item.generated ? "text-foreground" : "text-muted-foreground"
                      )}>
                        {item.label}
                      </span>
                    </div>
                    {item.generated && (item.edited || item.copied || item.printed) && (
                      <div className="flex items-center gap-2 ml-auto text-xs text-muted-foreground">
                        {item.edited && (
                          <span className="flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3 text-success" />
                            {t("student.completion.edited")}
                          </span>
                        )}
                        {item.copied && (
                          <span className="flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3 text-success" />
                            {t("student.completion.copied")}
                          </span>
                        )}
                        {item.printed && (
                          <span className="flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3 text-success" />
                            {t("student.completion.printed")}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  {!item.generated && (
                    <p className="ml-6 text-xs text-muted-foreground/60">
                      {t("student.completion.notGenerated")}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-md bg-muted/50 border border-border/40 p-3 space-y-2 text-sm">
            <p className="text-muted-foreground">{t('completion.archiveExplanation')}</p>
            <ul className="space-y-1.5 text-muted-foreground">
              <li className="flex items-start gap-2">
                <Save className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                <span><strong>{t('student.completion.saveForLater')}:</strong> {t('completion.saveForLaterHint')}</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 mt-0.5 text-success shrink-0" />
                <span><strong>{t('student.completion.endSession')}:</strong> {t('completion.completeHint')}</span>
              </li>
            </ul>
          </div>

          <div className="text-center space-y-3 pt-2">
            <p className="text-sm text-muted-foreground">
              {t("student.completion.readyToComplete")}
            </p>
            <div className="flex flex-col gap-2">
              <Button
                onClick={handleEndClick}
                variant="hero"
                size="default"
                disabled={!hasAnyContent || isCompleting || isSaving}
                className={cn("w-full rounded-sm", buttonStyles.hero)}
              >
                {isCompleting ? t("student.completion.completing") : t("student.completion.endSession")}
              </Button>
              <Button
                onClick={onSaveForLater}
                variant="outline"
                size="default"
                disabled={!hasAnyContent || isCompleting || isSaving}
                className={cn("w-full rounded-sm", buttonStyles.outline)}
              >
                {isSaving ? t("student.completion.saving") : t("student.completion.saveForLater")}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent className="rounded-sm border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>{t("student.completion.confirmEndTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("student.completion.confirmEndDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className={cn("rounded-sm", buttonStyles.outline)}>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmEnd} className={cn("rounded-sm", buttonStyles.primary)}>
              {t("student.completion.confirmEnd")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
