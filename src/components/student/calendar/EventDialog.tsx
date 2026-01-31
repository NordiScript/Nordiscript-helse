import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import { Trash2, Check, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useCalendarEvents, useEventCategories, type CalendarEvent, type EventCategory } from "@/hooks/useStudentCalendar";
import { toast } from "sonner";
import { EventCategorySelect } from "./EventCategorySelect";
import { EventDateTimePicker } from "./EventDateTimePicker";
import { EventSubjectThemeSelect } from "./EventSubjectThemeSelect";

interface EventDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDate: Date | null;
  event?: (CalendarEvent & { category: EventCategory | null }) | null;
  categories: EventCategory[];
}

export const EventDialog = ({
  open,
  onOpenChange,
  selectedDate,
  event,
  categories,
}: EventDialogProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { createEvent, updateEvent, deleteEvent } = useCalendarEvents(
    user?.id,
    selectedDate || new Date(),
    'week'
  );
  const { createCategory } = useEventCategories(user?.id);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [date, setDate] = useState<Date>(new Date());
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [isAllDay, setIsAllDay] = useState(false);
  const [isImportant, setIsImportant] = useState(false);
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [themeId, setThemeId] = useState<string | null>(null);

  const isEditing = !!event;

  const handleSubjectChange = useCallback((id: string | null) => {
    setSubjectId(id);
    // Clear theme when subject changes
    if (!id) setThemeId(null);
  }, []);

  const handleThemeChange = useCallback((id: string | null) => {
    setThemeId(id);
  }, []);

  // Reset form when dialog opens
  useEffect(() => {
    if (open) {
      if (event) {
        setTitle(event.title);
        setDescription(event.description || "");
        setCategoryId(event.category_id || "");
        const eventDate = new Date(event.start_time);
        setDate(eventDate);
        setStartTime(format(eventDate, 'HH:mm'));
        if (event.end_time) {
          setEndTime(format(new Date(event.end_time), 'HH:mm'));
        }
        setIsAllDay(event.is_all_day);
        setIsImportant(event.is_important || false);
        setSubjectId((event as any).subject_id || null);
        setThemeId((event as any).theme_id || null);
      } else if (selectedDate) {
        setTitle("");
        setDescription("");
        setCategoryId(categories[0]?.id || "");
        setDate(selectedDate);
        setStartTime(format(selectedDate, 'HH:mm'));
        const endDate = new Date(selectedDate);
        endDate.setHours(endDate.getHours() + 1);
        setEndTime(format(endDate, 'HH:mm'));
        setIsAllDay(false);
        setIsImportant(false);
        setSubjectId(null);
        setThemeId(null);
      }
    }
  }, [open, event, selectedDate, categories]);

  const handleCreateCategory = async (name: string, color: string): Promise<string | null> => {
    try {
      const newCat = await createCategory.mutateAsync({ name, color });
      toast.success(t('studentCalendar.categoryCreated'));
      return newCat?.id || null;
    } catch {
      toast.error(t('studentCalendar.categoryCreateError'));
      return null;
    }
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      toast.error(t('studentCalendar.titleRequired'));
      return;
    }

    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);

    const startDateTime = new Date(date);
    startDateTime.setHours(startHour, startMin, 0, 0);

    const endDateTime = new Date(date);
    endDateTime.setHours(endHour, endMin, 0, 0);

    try {
      if (isEditing && event) {
        await updateEvent.mutateAsync({
          id: event.id,
          title,
          description,
          category_id: categoryId || undefined,
          start_time: startDateTime,
          end_time: endDateTime,
          is_all_day: isAllDay,
          is_important: isImportant,
          subject_id: subjectId,
          theme_id: themeId,
        });
        toast.success(t('studentCalendar.eventUpdated'));
      } else {
        await createEvent.mutateAsync({
          title,
          description,
          category_id: categoryId || undefined,
          start_time: startDateTime,
          end_time: endDateTime,
          is_all_day: isAllDay,
          is_important: isImportant,
          subject_id: subjectId,
          theme_id: themeId,
        });
        toast.success(t('studentCalendar.eventCreated'));
      }
      onOpenChange(false);
    } catch {
      toast.error(t('studentCalendar.saveError'));
    }
  };

  const handleDelete = async () => {
    if (!event) return;
    
    try {
      await deleteEvent.mutateAsync(event.id);
      toast.success(t('studentCalendar.eventDeleted'));
      onOpenChange(false);
    } catch {
      toast.error(t('studentCalendar.deleteError'));
    }
  };

  const handleToggleComplete = async () => {
    if (!event) return;
    
    try {
      await updateEvent.mutateAsync({
        id: event.id,
        is_completed: !event.is_completed,
      });
      toast.success(event.is_completed 
        ? t('studentCalendar.markedIncomplete') 
        : t('studentCalendar.markedComplete')
      );
    } catch {
      toast.error(t('studentCalendar.updateError'));
    }
  };

  const handleGoToSession = () => {
    if (event?.session_id) {
      navigate(`/student/dashboard/archive/${event.session_id}`);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>
            {isEditing ? t('studentCalendar.editEvent') : t('studentCalendar.newEvent')}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4 overflow-y-auto flex-1 min-h-0 pr-2">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">{t('studentCalendar.eventTitle')}</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('studentCalendar.titlePlaceholder')}
            />
          </div>

          {/* Category */}
          <EventCategorySelect
            categoryId={categoryId}
            onCategoryChange={setCategoryId}
            categories={categories}
            onCreateCategory={handleCreateCategory}
            isCreating={createCategory.isPending}
          />

          {/* Date & Time */}
          <EventDateTimePicker
            date={date}
            onDateChange={setDate}
            startTime={startTime}
            onStartTimeChange={setStartTime}
            endTime={endTime}
            onEndTimeChange={setEndTime}
            isAllDay={isAllDay}
            onIsAllDayChange={setIsAllDay}
            isImportant={isImportant}
            onIsImportantChange={setIsImportant}
          />

          {/* Subject & Theme */}
          <EventSubjectThemeSelect
            subjectId={subjectId}
            themeId={themeId}
            onSubjectChange={handleSubjectChange}
            onThemeChange={handleThemeChange}
          />

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">{t('studentCalendar.description')}</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t('studentCalendar.descriptionPlaceholder')}
              rows={3}
            />
          </div>

          {/* Recommendation info */}
          {event?.is_recommendation && (
            <div className="p-3 bg-primary/10 rounded-md space-y-2">
              <p className="text-sm text-muted-foreground">
                {t('studentCalendar.recommendationInfo')}
              </p>
              {event.session_id && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleGoToSession}
                  className="w-full"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  {t('studentCalendar.goToSession')}
                </Button>
              )}
            </div>
          )}

          {/* Delete event section */}
          {isEditing && (
            <div className="pt-2 border-t border-border/50">
              <Button
                variant="ghost"
                className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={handleDelete}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                {t('studentCalendar.deleteEvent')}
              </Button>
            </div>
          )}
        </div>

        <DialogFooter className="flex-shrink-0 flex-col sm:flex-row gap-2 pt-4 border-t">
          {isEditing && (
            <Button
              variant="outline"
              onClick={handleToggleComplete}
              className="sm:mr-auto"
            >
              <Check className="h-4 w-4 mr-2" />
              {event?.is_completed 
                ? t('studentCalendar.markIncomplete') 
                : t('studentCalendar.markComplete')
              }
            </Button>
          )}
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('studentCalendar.close')}
          </Button>
          <Button onClick={handleSubmit}>
            {isEditing ? t('common.save') : t('studentCalendar.createEvent')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
