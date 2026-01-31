import { useTranslation } from "react-i18next";
import { Search, Filter, Calendar, Check, Clock, X, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { nb, enUS, sv } from "date-fns/locale";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | "completed" | "pending";

interface StudentArchiveFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: StatusFilter;
  onStatusFilterChange: (value: StatusFilter) => void;
  dateFilter: Date | undefined;
  onDateFilterChange: (value: Date | undefined) => void;
  selectedCount: number;
  isBulkDeleting: boolean;
  onClearSelection: () => void;
  onBulkDelete: () => void;
}

export const StudentArchiveFilters = ({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  dateFilter,
  onDateFilterChange,
  selectedCount,
  isBulkDeleting,
  onClearSelection,
  onBulkDelete,
}: StudentArchiveFiltersProps) => {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.language === 'no' ? nb : i18n.language === 'sv' ? sv : enUS;

  const getFilterLabel = () => {
    if (statusFilter === "completed") return t('student.archive.completed');
    if (statusFilter === "pending") return t('student.archive.savedForLater');
    return t('student.archive.filter');
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder={t('student.archive.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-[5px] bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors"
          />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="outline" 
              size="default" 
              className={cn(
                "rounded-[5px] border-border",
                statusFilter !== "all" && "border-primary bg-primary/5"
              )}
            >
              <Filter className="h-4 w-4" />
              {getFilterLabel()}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 rounded-[5px] border-border bg-popover">
            <DropdownMenuCheckboxItem
              checked={statusFilter === "all"}
              onCheckedChange={() => onStatusFilterChange("all")}
            >
              {t('student.archive.all')}
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={statusFilter === "completed"}
              onCheckedChange={() => onStatusFilterChange("completed")}
            >
              <Check className="h-3 w-3 mr-1 text-success" />
              {t('student.archive.completed')}
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={statusFilter === "pending"}
              onCheckedChange={() => onStatusFilterChange("pending")}
            >
              <Clock className="h-3 w-3 mr-1 text-warning" />
              {t('student.archive.savedForLater')}
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="flex items-center gap-1">
          <Popover>
            <PopoverTrigger asChild>
              <Button 
                variant="outline" 
                size="default" 
              className={cn(
                  "rounded-[5px] border-border",
                  dateFilter && "border-primary bg-primary/5"
                )}
              >
                <Calendar className="h-4 w-4" />
                {dateFilter ? format(dateFilter, i18n.language === 'no' ? "dd. MMM" : "MMM dd", { locale: dateLocale }) : t('student.archive.date')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 rounded-[5px] border-border bg-popover" align="end">
              <CalendarComponent
                mode="single"
                selected={dateFilter}
                onSelect={onDateFilterChange}
                initialFocus
                locale={dateLocale}
                className="p-3 pointer-events-auto"
              />
            </PopoverContent>
          </Popover>
          {dateFilter && (
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-[5px]" onClick={() => onDateFilterChange(undefined)}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {selectedCount > 0 && (
        <div className="flex items-center justify-between p-3 rounded-[5px] bg-primary/5 border border-primary/30">
          <span className="text-sm font-medium text-foreground">
            {selectedCount} {t('student.archive.selected')}
          </span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="rounded-[5px]" onClick={onClearSelection}>
              {t('student.archive.cancel')}
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm" className="rounded-[5px]" disabled={isBulkDeleting}>
                  <Trash2 className="h-4 w-4 mr-1" />
                  {isBulkDeleting ? t('student.archive.deleting') : `${t('student.archive.delete')} ${selectedCount}`}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="rounded-[5px] border-border">
                <AlertDialogHeader>
                  <AlertDialogTitle>{t('student.archive.deleteBulkConfirmTitle', { count: selectedCount })}</AlertDialogTitle>
                  <AlertDialogDescription>{t('student.archive.deleteBulkConfirmDescription')}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="rounded-[5px]">{t('student.archive.cancel')}</AlertDialogCancel>
                  <AlertDialogAction onClick={onBulkDelete} className="rounded-[5px] bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    {t('student.archive.deleteAllSelected')}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      )}
    </>
  );
};
