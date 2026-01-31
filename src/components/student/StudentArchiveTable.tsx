import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, Clock, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { format } from "date-fns";
import { nb, enUS, sv } from "date-fns/locale";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import type { Tables } from "@/integrations/supabase/types";

type StudentSession = Tables<"student_sessions">;

interface StudentArchiveTableProps {
  filteredData: StudentSession[];
  isLoading: boolean;
  selectedIds: Set<string>;
  deletingId: string | null;
  onToggleSelection: (id: string) => void;
  onToggleSelectAll: () => void;
  onDelete: (id: string) => void;
}

export const StudentArchiveTable = ({
  filteredData,
  isLoading,
  selectedIds,
  deletingId,
  onToggleSelection,
  onToggleSelectAll,
  onDelete,
}: StudentArchiveTableProps) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const dateLocale = i18n.language === 'no' ? nb : i18n.language === 'sv' ? sv : enUS;

  const getStatusBadge = (isCompleted: boolean | null) => {
    if (isCompleted) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-[5px] text-xs font-medium bg-success/10 text-success border border-success/20">
          {t('student.archive.completed')}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[5px] text-xs font-medium bg-warning/10 text-warning border border-warning/20">
        <Clock className="h-3 w-3" />
        {t('student.archive.savedForLater')}
      </span>
    );
  };

  const getSessionPreview = (item: StudentSession) => {
    if (item.lecture_notes) return item.lecture_notes.slice(0, 60);
    if (item.glossary) return item.glossary.slice(0, 60);
    if (item.group_work) return item.group_work.slice(0, 60);
    if (item.study_technique) return item.study_technique.slice(0, 60);
    if (item.title) return item.title;
    return t('student.archive.noContent');
  };

  const getContentBadges = (item: StudentSession) => {
    const badges: string[] = [];
    if (item.lecture_notes && item.lecture_notes.length > 50) badges.push(t('student.tabs.lectureNotes'));
    if (item.glossary && item.glossary.length > 50) badges.push(t('student.tabs.glossary'));
    if (item.group_work && item.group_work.length > 50) badges.push(t('student.tabs.groupWork'));
    if (item.study_technique && item.study_technique.length > 50) badges.push(t('student.tabs.studyTechnique'));
    return badges;
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground">{t('student.archive.loading')}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto overscroll-x-auto touch-pan-x" style={{ WebkitOverflowScrolling: 'touch' }}>
      <table className="w-full min-w-[800px]">
        <thead>
          <tr className="border-b border-border bg-muted/30">
            <th className="w-12 p-4">
              <Checkbox 
                checked={filteredData.length > 0 && selectedIds.size === filteredData.length} 
                onCheckedChange={onToggleSelectAll}
                className="rounded-[5px]"
              />
            </th>
            <th className="text-left p-4 font-semibold text-foreground">{t('student.archive.session')}</th>
            <th className="text-left p-4 font-semibold text-foreground hidden md:table-cell">{t('student.archive.date')}</th>
            <th className="text-left p-4 font-semibold text-foreground hidden lg:table-cell">{t('student.archive.preview')}</th>
            <th className="text-left p-4 font-semibold text-foreground">{t('student.archive.status')}</th>
            <th className="text-right p-4 font-semibold text-foreground">{t('student.archive.action')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {filteredData.map((item) => (
            <tr 
              key={item.id} 
              className={cn(
                "hover:bg-muted/30 transition-colors cursor-pointer", 
                selectedIds.has(item.id) && "bg-primary/5"
              )}
              onClick={() => navigate(`/student/dashboard/archive/${item.id}`)}
            >
              <td className="w-12 p-4" onClick={(e) => e.stopPropagation()}>
                <Checkbox 
                  checked={selectedIds.has(item.id)} 
                  onCheckedChange={() => onToggleSelection(item.id)}
                  className="rounded-[5px]"
                />
              </td>
              <td className="p-4">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-10 h-10 rounded-[5px] flex items-center justify-center shrink-0 border",
                    item.is_completed 
                      ? "bg-primary/10 border-primary/20" 
                      : "bg-warning/10 border-warning/20"
                  )}>
                    <BookOpen className={cn("h-5 w-5", item.is_completed ? "text-primary" : "text-warning")} />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{item.title || `${t('student.archive.session')} #${item.id.slice(0, 8)}`}</p>
                    <p className="text-sm text-muted-foreground md:hidden">
                      {format(new Date(item.created_at), i18n.language === 'no' ? "dd. MMM yyyy, HH:mm" : "MMM dd, yyyy, HH:mm", { locale: dateLocale })}
                    </p>
                  </div>
                </div>
              </td>
              <td className="p-4 text-muted-foreground hidden md:table-cell">
                {format(new Date(item.created_at), i18n.language === 'no' ? "dd. MMM yyyy, HH:mm" : "MMM dd, yyyy, HH:mm", { locale: dateLocale })}
              </td>
              <td className="p-4 text-muted-foreground hidden lg:table-cell">
                <div className="flex flex-col gap-1">
                  <span className="line-clamp-1 text-sm">{getSessionPreview(item)}...</span>
                  {getContentBadges(item).length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {getContentBadges(item).map((badge, idx) => (
                        <span key={idx} className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-primary/10 text-primary border border-primary/20">
                          {badge}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </td>
              <td className="p-4">
                {getStatusBadge(item.is_completed)}
              </td>
              <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-end gap-2">
                  <Button variant="outline" size="sm" asChild className="gap-1.5 rounded-[5px] border-border">
                    <Link to={`/student/dashboard/archive/${item.id}`}>
                      <ExternalLink className="h-3.5 w-3.5" />
                      {t('common.open')}
                    </Link>
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 rounded-[5px] text-destructive hover:text-destructive hover:bg-destructive/10" 
                        disabled={deletingId === item.id}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="rounded-[5px] border-border">
                      <AlertDialogHeader>
                        <AlertDialogTitle>{t('student.archive.deleteConfirmTitle')}</AlertDialogTitle>
                        <AlertDialogDescription>{t('student.archive.deleteConfirmDescription')}</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="rounded-[5px]">{t('student.archive.cancel')}</AlertDialogCancel>
                        <AlertDialogAction 
                          onClick={() => onDelete(item.id)} 
                          className="rounded-[5px] bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          {t('student.archive.delete')}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
