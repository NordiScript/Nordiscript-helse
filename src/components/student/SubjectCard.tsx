import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { BookMarked, FileText, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStudentButtonStyles } from "@/hooks/useStudentButtonStyles";

interface SubjectCardProps {
  name: string;
  color?: string;
  notesCount: number;
  isUncategorized?: boolean;
}

export const SubjectCard = ({ name, color, notesCount, isUncategorized }: SubjectCardProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const buttonStyles = useStudentButtonStyles();

  const handleClick = () => {
    if (isUncategorized) {
      navigate(`/student/dashboard/archive/subject/${encodeURIComponent(t('student.subject.uncategorized'))}`);
    } else {
      navigate(`/student/dashboard/archive/subject/${encodeURIComponent(name)}`);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={cn(
        "group relative w-full p-5 rounded-lg transition-all duration-200",
        "text-left focus:outline-none focus:ring-2 focus:ring-primary/20",
        buttonStyles.isStudent
          ? "bg-white shadow-sm hover:bg-[hsl(168,42%,36%,0.08)]"
          : "border border-border bg-card hover:border-primary/50 hover:shadow-md"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: isUncategorized ? 'hsl(var(--muted))' : color ? `${color}20` : 'hsl(var(--primary) / 0.1)' }}
          >
            <BookMarked
              className="h-5 w-5"
              style={{ color: isUncategorized ? 'hsl(var(--muted-foreground))' : color || 'hsl(var(--primary))' }}
            />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-foreground truncate">{name}</h3>
            <div className="flex items-center gap-1.5 mt-1 text-sm text-muted-foreground">
              <FileText className="h-3.5 w-3.5" />
              <span>
                {notesCount === 0
                  ? t('student.subject.emptySubject')
                  : notesCount === 1
                    ? t('student.subject.notesCount', { count: notesCount })
                    : t('student.subject.notesCountPlural', { count: notesCount })
                }
              </span>
            </div>
          </div>
        </div>
        <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0 mt-2" />
      </div>
    </button>
  );
};
