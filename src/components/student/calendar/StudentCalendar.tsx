import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { format, addWeeks, subWeeks, addMonths, subMonths } from "date-fns";
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, RefreshCw, Link2, MoreVertical, Settings } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { useCalendarEvents, useEventCategories, useSyncRecommendationsToCalendar } from "@/hooks/useStudentCalendar";
import { CalendarWeekView } from "./CalendarWeekView";
import { CalendarMonthView } from "./CalendarMonthView";
import { EventDialog } from "./EventDialog";
import { CategoryManager } from "./CategoryManager";
import { ImportCalendarDialog } from "./ImportCalendarDialog";
import { getDateLocale } from "@/lib/formatUtils";
import { toast } from "sonner";
import { useStudentButtonStyles } from "@/hooks/useStudentButtonStyles";
import { cn } from "@/lib/utils";

export const StudentCalendar = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const buttonStyles = useStudentButtonStyles();
  const [viewDate, setViewDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [isCategoryManagerOpen, setIsCategoryManagerOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);

  const { data: events, isLoading: eventsLoading } = useCalendarEvents(user?.id, viewDate, viewMode);
  const { data: categories } = useEventCategories(user?.id);
  const syncRecommendations = useSyncRecommendationsToCalendar(user?.id);

  const dateLocale = getDateLocale(i18n.language);

  // Auto-sync recommendations on mount
  useEffect(() => {
    if (user?.id && categories && categories.length > 0) {
      syncRecommendations.mutate();
    }
  }, [user?.id, categories?.length]);

  const navigatePrev = () => {
    if (viewMode === 'week') {
      setViewDate(subWeeks(viewDate, 1));
    } else {
      setViewDate(subMonths(viewDate, 1));
    }
  };

  const navigateNext = () => {
    if (viewMode === 'week') {
      setViewDate(addWeeks(viewDate, 1));
    } else {
      setViewDate(addMonths(viewDate, 1));
    }
  };

  const goToToday = () => {
    setViewDate(new Date());
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    setSelectedEventId(null);
    setIsEventDialogOpen(true);
  };

  const handleEventClick = (eventId: string) => {
    setSelectedEventId(eventId);
    setSelectedDate(null);
    setIsEventDialogOpen(true);
  };

  const handleSyncRecommendations = async () => {
    try {
      await syncRecommendations.mutateAsync();
      toast.success(t('studentCalendar.recommendationsSynced'));
    } catch {
      toast.error(t('studentCalendar.syncError'));
    }
  };

  const getHeaderTitle = () => {
    if (viewMode === 'week') {
      return format(viewDate, 'MMMM yyyy', { locale: dateLocale });
    }
    return format(viewDate, 'MMMM yyyy', { locale: dateLocale });
  };

  const selectedEvent = selectedEventId 
    ? events?.find(e => e.id === selectedEventId) 
    : null;

  return (
    <Card className="border-border/60 shadow-soft">
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <CardTitle className="text-base flex items-center gap-2">
            <CalendarIcon className="h-4 w-4 text-primary" />
            {t('studentCalendar.title')}
          </CardTitle>
          
          <div className="flex items-center gap-2">
            <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as 'week' | 'month')}>
              <TabsList className="h-8">
                <TabsTrigger value="week" className="text-xs px-3">
                  {t('studentCalendar.week')}
                </TabsTrigger>
                <TabsTrigger value="month" className="text-xs px-3">
                  {t('studentCalendar.month')}
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(
                    "h-8 w-8", 
                    buttonStyles.isStudent && "bg-white shadow-sm text-[#1A3D2E] hover:!bg-[hsl(168,42%,36%,0.12)] hover:!border-[hsl(168,42%,36%,0.25)]"
                  )}
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-card border border-border shadow-lg z-50">
                <DropdownMenuItem onClick={() => setIsImportDialogOpen(true)} className="gap-2 cursor-pointer">
                  <Link2 className="h-4 w-4" />
                  {t('studentCalendar.importCalendar')}
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={handleSyncRecommendations} 
                  disabled={syncRecommendations.isPending}
                  className="gap-2 cursor-pointer"
                >
                  <RefreshCw className={`h-4 w-4 ${syncRecommendations.isPending ? 'animate-spin' : ''}`} />
                  {t('studentCalendar.syncRecommendations')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setIsCategoryManagerOpen(true)} className="gap-2 cursor-pointer">
                  <Settings className="h-4 w-4" />
                  {t('studentCalendar.manageCategories')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="icon" 
              className={cn(
                "h-8 w-8", 
                buttonStyles.isStudent && "bg-white shadow-sm text-[#1A3D2E] hover:!bg-[hsl(168,42%,36%,0.12)] hover:!border-[hsl(168,42%,36%,0.25)]"
              )} 
              onClick={navigatePrev}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className={cn(
                "h-8", 
                buttonStyles.isStudent && "bg-white shadow-sm text-[#1A3D2E] hover:!bg-[hsl(168,42%,36%,0.12)] hover:!border-[hsl(168,42%,36%,0.25)]"
              )} 
              onClick={goToToday}
            >
              {t('studentCalendar.today')}
            </Button>
            <Button 
              variant="outline" 
              size="icon" 
              className={cn(
                "h-8 w-8", 
                buttonStyles.isStudent && "bg-white shadow-sm text-[#1A3D2E] hover:!bg-[hsl(168,42%,36%,0.12)] hover:!border-[hsl(168,42%,36%,0.25)]"
              )} 
              onClick={navigateNext}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium ml-2 capitalize">
              {getHeaderTitle()}
            </span>
          </div>

          <Button
              size="sm"
              className={cn(
                "h-8", 
                buttonStyles.isStudent && "!bg-[hsl(168,42%,36%,0.12)] !border-[hsl(168,42%,36%,0.25)] text-[#1A3D2E] hover:!bg-[hsl(168,42%,36%,0.2)]"
              )}
              onClick={() => {
                setSelectedDate(new Date());
                setSelectedEventId(null);
                setIsEventDialogOpen(true);
              }}
            >
              <Plus className="h-4 w-4 mr-1" />
              {t('studentCalendar.addEvent')}
            </Button>
        </div>
      </CardHeader>

      <CardContent>
        {eventsLoading ? (
          <div className="h-96 flex items-center justify-center">
            <div className="animate-pulse text-muted-foreground">
              {t('common.loading')}
            </div>
          </div>
        ) : viewMode === 'week' ? (
          <CalendarWeekView
            viewDate={viewDate}
            events={events || []}
            onDateClick={handleDateClick}
            onEventClick={handleEventClick}
          />
        ) : (
          <CalendarMonthView
            viewDate={viewDate}
            events={events || []}
            onDateClick={handleDateClick}
            onEventClick={handleEventClick}
          />
        )}
      </CardContent>

      <EventDialog
        open={isEventDialogOpen}
        onOpenChange={setIsEventDialogOpen}
        selectedDate={selectedDate}
        event={selectedEvent}
        categories={categories || []}
      />

      <CategoryManager
        open={isCategoryManagerOpen}
        onOpenChange={setIsCategoryManagerOpen}
        categories={categories || []}
      />

      <ImportCalendarDialog
        open={isImportDialogOpen}
        onOpenChange={setIsImportDialogOpen}
      />
    </Card>
  );
};
