import { 
  parseISO,
  isSameDay,
  isWithinInterval,
  startOfDay,
  endOfDay
} from "date-fns";
import { cn } from "@/lib/utils";
import { type CalendarEvent, type EventCategory } from "@/hooks/useStudentCalendar";
import { Check, Lightbulb } from "lucide-react";

interface MultiDayEventsBannerProps {
  events: (CalendarEvent & { category: EventCategory | null })[];
  weekDays: Date[];
  onEventClick: (eventId: string) => void;
}

export const MultiDayEventsBanner = ({ 
  events, 
  weekDays, 
  onEventClick 
}: MultiDayEventsBannerProps) => {
  if (events.length === 0) return null;

  const getMultiDayEventSpan = (event: CalendarEvent & { category: EventCategory | null }) => {
    const startDate = parseISO(event.start_time);
    const endDate = event.end_time ? parseISO(event.end_time) : startDate;
    
    const spans: { dayIndex: number; isStart: boolean; isEnd: boolean }[] = [];
    
    weekDays.forEach((day, index) => {
      if (isWithinInterval(day, { start: startOfDay(startDate), end: endOfDay(endDate) }) ||
          isSameDay(day, startDate) || isSameDay(day, endDate)) {
        spans.push({
          dayIndex: index,
          isStart: isSameDay(day, startDate),
          isEnd: isSameDay(day, endDate)
        });
      }
    });
    
    return spans;
  };

  // Group events by day for cell-based rendering
  const eventsByDay = weekDays.map((day, dayIndex) => {
    return events.filter(event => {
      const startDate = parseISO(event.start_time);
      const endDate = event.end_time ? parseISO(event.end_time) : startDate;
      return isWithinInterval(day, { start: startOfDay(startDate), end: endOfDay(endDate) }) ||
             isSameDay(day, startDate) || isSameDay(day, endDate);
    });
  });

  const maxEventsInDay = Math.max(...eventsByDay.map(e => e.length), 1);

  return (
    <div className="min-w-[700px] flex-shrink-0 border-b border-border/60">
      <div className="grid grid-cols-[60px_repeat(7,1fr)]">
        <div className="p-1 text-xs text-muted-foreground"></div>
        {weekDays.map((day, dayIndex) => {
          const dayEvents = eventsByDay[dayIndex];
          
          return (
            <div 
              key={dayIndex} 
              className="p-1 flex flex-col gap-0.5 border-l border-border/40"
              style={{ minHeight: `${maxEventsInDay * 22 + 8}px` }}
            >
              {dayEvents.map((event) => {
                const color = event.category?.color || '#3B82F6';
                const startDate = parseISO(event.start_time);
                const endDate = event.end_time ? parseISO(event.end_time) : startDate;
                const isStart = isSameDay(day, startDate);
                const isEnd = isSameDay(day, endDate);
                
                return (
                  <div
                    key={event.id}
                    className={cn(
                      "h-5 text-xs cursor-pointer hover:opacity-80 transition-opacity overflow-hidden flex items-center px-1.5",
                      isStart && isEnd && "rounded",
                      isStart && !isEnd && "rounded-l",
                      !isStart && isEnd && "rounded-r",
                      !isStart && !isEnd && "rounded-none",
                      event.is_completed && "opacity-60"
                    )}
                    style={{
                      backgroundColor: `${color}25`,
                      borderLeft: isStart ? `3px solid ${color}` : undefined,
                    }}
                    onClick={() => onEventClick(event.id)}
                  >
                    <div className={cn(
                      "flex items-center gap-1 truncate",
                      event.is_completed && "line-through"
                    )}>
                      {event.is_recommendation && isStart && (
                        <Lightbulb className="h-3 w-3 flex-shrink-0" style={{ color }} />
                      )}
                      {event.is_completed && isStart && (
                        <Check className="h-3 w-3 flex-shrink-0" style={{ color }} />
                      )}
                      {isStart && (
                        <span className="truncate font-medium" style={{ color }}>{event.title}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};
