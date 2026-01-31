import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { 
  format, 
  startOfMonth, 
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameMonth,
  isSameDay,
  isToday,
  parseISO
} from "date-fns";
import { getDateLocale } from "@/lib/formatUtils";
import { cn } from "@/lib/utils";
import { type CalendarEvent, type EventCategory } from "@/hooks/useStudentCalendar";
import { Check, Lightbulb } from "lucide-react";

interface CalendarMonthViewProps {
  viewDate: Date;
  events: (CalendarEvent & { category: EventCategory | null })[];
  onDateClick: (date: Date) => void;
  onEventClick: (eventId: string) => void;
}

export const CalendarMonthView = ({
  viewDate,
  events,
  onDateClick,
  onEventClick,
}: CalendarMonthViewProps) => {
  const { t, i18n } = useTranslation();
  const dateLocale = getDateLocale(i18n.language);

  // Generate calendar grid
  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(viewDate);
    const monthEnd = endOfMonth(viewDate);
    const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

    const days: Date[] = [];
    let currentDay = calendarStart;

    while (currentDay <= calendarEnd) {
      days.push(currentDay);
      currentDay = addDays(currentDay, 1);
    }

    return days;
  }, [viewDate]);

  // Group events by day
  const eventsByDay = useMemo(() => {
    const map = new Map<string, (CalendarEvent & { category: EventCategory | null })[]>();
    
    events.forEach(event => {
      const eventDate = parseISO(event.start_time);
      const dayKey = format(eventDate, 'yyyy-MM-dd');
      
      if (!map.has(dayKey)) {
        map.set(dayKey, []);
      }
      map.get(dayKey)!.push(event);
    });
    
    return map;
  }, [events]);

  // Generate localized weekday names starting from Monday
  const weekDayNames = useMemo(() => {
    const monday = startOfWeek(new Date(), { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => 
      format(addDays(monday, i), 'EEE', { locale: dateLocale })
    );
  }, [dateLocale]);

  return (
    <div className="overflow-auto">
      {/* Header with day names */}
      <div className="grid grid-cols-7 border-b border-border/60">
        {weekDayNames.map((day, index) => (
          <div
            key={index}
            className="p-2 text-center text-xs font-medium text-muted-foreground capitalize"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7">
        {calendarDays.map((day) => {
          const dayKey = format(day, 'yyyy-MM-dd');
          const dayEvents = eventsByDay.get(dayKey) || [];
          const isCurrentMonth = isSameMonth(day, viewDate);

          return (
            <div
              key={day.toISOString()}
              className={cn(
                "min-h-24 p-1 border-b border-r border-border/30 cursor-pointer hover:bg-muted/30 transition-colors",
                !isCurrentMonth && "bg-muted/20",
                isToday(day) && "bg-primary/5"
              )}
              onClick={() => {
                const clickDate = new Date(day);
                clickDate.setHours(9, 0, 0, 0);
                onDateClick(clickDate);
              }}
            >
              <div className={cn(
                "text-sm font-medium mb-1",
                !isCurrentMonth && "text-muted-foreground",
                isToday(day) && "text-primary"
              )}>
                {format(day, 'd')}
              </div>
              
              <div className="space-y-0.5">
                {dayEvents.slice(0, 3).map((event) => {
                  const eventTime = parseISO(event.start_time);
                  const color = event.category?.color || '#3B82F6';
                  
                  return (
                    <div
                      key={event.id}
                      className={cn(
                        "text-xs px-1 py-0.5 rounded truncate cursor-pointer hover:opacity-80 transition-opacity",
                        event.is_completed && "opacity-60 line-through"
                      )}
                      style={{
                        backgroundColor: event.is_recommendation 
                          ? `${color}20` 
                          : `${color}30`,
                        borderLeft: `2px solid ${color}`,
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onEventClick(event.id);
                      }}
                    >
                      <div className="flex items-center gap-0.5">
                        {event.is_recommendation && (
                          <Lightbulb className="h-2.5 w-2.5 flex-shrink-0" />
                        )}
                        {event.is_completed && (
                          <Check className="h-2.5 w-2.5 flex-shrink-0" />
                        )}
                        <span className="truncate">
                          {format(eventTime, 'HH:mm')} {event.title}
                        </span>
                      </div>
                    </div>
                  );
                })}
                {dayEvents.length > 3 && (
                  <div className="text-xs text-muted-foreground px-1">
                    {t('studentCalendar.moreEvents', { count: dayEvents.length - 3 })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
