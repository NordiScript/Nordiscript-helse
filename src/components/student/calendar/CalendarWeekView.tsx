import { useMemo, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { 
  format, 
  startOfWeek, 
  addDays, 
  isToday,
  parseISO,
  isSameDay,
} from "date-fns";
import { getDateLocale } from "@/lib/formatUtils";
import { cn } from "@/lib/utils";
import { type CalendarEvent, type EventCategory } from "@/hooks/useStudentCalendar";
import { CalendarWeekViewHeader } from "./CalendarWeekViewHeader";
import { MultiDayEventsBanner } from "./MultiDayEventsBanner";
import { WeekGridEvent } from "./WeekGridEvent";

interface CalendarWeekViewProps {
  viewDate: Date;
  events: (CalendarEvent & { category: EventCategory | null })[];
  onDateClick: (date: Date) => void;
  onEventClick: (eventId: string) => void;
}

// Constants
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const DEFAULT_START_HOUR = 7;
const HOUR_HEIGHT = 64;

export const CalendarWeekView = ({
  viewDate,
  events,
  onDateClick,
  onEventClick,
}: CalendarWeekViewProps) => {
  const { i18n } = useTranslation();
  const dateLocale = getDateLocale(i18n.language);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  const weekStart = startOfWeek(viewDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  // Scroll to default hour (07:00) on mount
  useEffect(() => {
    if (scrollContainerRef.current) {
      const scrollPosition = DEFAULT_START_HOUR * HOUR_HEIGHT;
      scrollContainerRef.current.scrollTop = scrollPosition;
    }
  }, []);

  // Separate multi-day events from single-day events
  const { multiDayEvents, singleDayEvents } = useMemo(() => {
    const multiDay: (CalendarEvent & { category: EventCategory | null })[] = [];
    const singleDay: (CalendarEvent & { category: EventCategory | null })[] = [];
    
    events.forEach(event => {
      const startDate = parseISO(event.start_time);
      const endDate = event.end_time ? parseISO(event.end_time) : startDate;
      
      if (!isSameDay(startDate, endDate) || event.is_all_day) {
        multiDay.push(event);
      } else {
        singleDay.push(event);
      }
    });
    
    return { multiDayEvents: multiDay, singleDayEvents: singleDay };
  }, [events]);

  // Group single-day events by day for positioning
  const eventsByDay = useMemo(() => {
    const map = new Map<string, (CalendarEvent & { category: EventCategory | null })[]>();
    
    singleDayEvents.forEach(event => {
      const eventDate = parseISO(event.start_time);
      const dayKey = format(eventDate, 'yyyy-MM-dd');
      
      if (!map.has(dayKey)) {
        map.set(dayKey, []);
      }
      map.get(dayKey)!.push(event);
    });
    
    return map;
  }, [singleDayEvents]);

  return (
    <div className="flex flex-col overflow-hidden">
      {/* Fixed header with day names */}
      <CalendarWeekViewHeader weekDays={weekDays} dateLocale={dateLocale} />

      {/* Multi-day events banner section */}
      <MultiDayEventsBanner 
        events={multiDayEvents} 
        weekDays={weekDays} 
        onEventClick={onEventClick} 
      />

      {/* Scrollable time grid */}
      <div 
        ref={scrollContainerRef}
        className="overflow-auto min-w-[700px]"
        style={{ maxHeight: `${13 * HOUR_HEIGHT}px` }}
      >
        <div className="relative">
          {/* Time grid background */}
          {HOURS.map((hour) => (
            <div
              key={hour}
              className="grid grid-cols-[60px_repeat(7,1fr)] border-b border-border/30"
            >
              <div className="p-1 text-xs text-muted-foreground text-right pr-2 h-16">
                {String(hour).padStart(2, '0')}:00
              </div>
              {weekDays.map((day) => (
                <div
                  key={`${day.toISOString()}-${hour}`}
                  className={cn(
                    "border-l border-border/40 h-16 cursor-pointer hover:bg-muted/30 transition-colors relative",
                    isToday(day) && "bg-primary/5"
                  )}
                  onClick={() => {
                    const clickDate = new Date(day);
                    clickDate.setHours(hour, 0, 0, 0);
                    onDateClick(clickDate);
                  }}
                >
                  {/* Half-hour line */}
                  <div className="absolute left-0 right-0 top-1/2 border-t border-border/20" />
                  {/* Quarter-hour lines */}
                  <div className="absolute left-0 right-0 top-1/4 border-t border-border/10" />
                  <div className="absolute left-0 right-0 top-3/4 border-t border-border/10" />
                </div>
              ))}
            </div>
          ))}

          {/* Events layer - positioned absolutely over the grid */}
          <div 
            className="absolute inset-0 pointer-events-none"
            style={{ height: `${HOURS.length * HOUR_HEIGHT}px` }}
          >
            <div 
              className="grid grid-cols-[60px_repeat(7,1fr)]"
              style={{ height: `${HOURS.length * HOUR_HEIGHT}px` }}
            >
              <div /> {/* Time column spacer */}
              {weekDays.map((day) => {
                const dayKey = format(day, 'yyyy-MM-dd');
                const dayEvents = eventsByDay.get(dayKey) || [];

                return (
                  <div 
                    key={dayKey} 
                    className="relative border-l border-transparent"
                    style={{ height: `${HOURS.length * HOUR_HEIGHT}px` }}
                  >
                    {dayEvents.map((event) => (
                      <WeekGridEvent
                        key={event.id}
                        event={event}
                        hourHeight={HOUR_HEIGHT}
                        onEventClick={onEventClick}
                      />
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
