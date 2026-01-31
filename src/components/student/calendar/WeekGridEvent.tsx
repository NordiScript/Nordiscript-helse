import { format, parseISO, getHours, getMinutes, differenceInMinutes } from "date-fns";
import { cn } from "@/lib/utils";
import { type CalendarEvent, type EventCategory } from "@/hooks/useStudentCalendar";
import { Check, Lightbulb } from "lucide-react";

interface WeekGridEventProps {
  event: CalendarEvent & { category: EventCategory | null };
  hourHeight: number;
  onEventClick: (eventId: string) => void;
}

export const WeekGridEvent = ({ 
  event, 
  hourHeight, 
  onEventClick 
}: WeekGridEventProps) => {
  const startTime = parseISO(event.start_time);
  const startHour = getHours(startTime);
  const startMinutes = getMinutes(startTime);
  
  // Calculate top position (hours * hourHeight + minutes offset)
  const topPx = startHour * hourHeight + (startMinutes / 60) * hourHeight;
  const heightPx = getEventHeight(event, hourHeight);
  
  const color = event.category?.color || '#3B82F6';
  const eventStyle = {
    backgroundColor: event.is_recommendation 
      ? `${color}20` 
      : `${color}30`,
    borderLeftColor: color,
    borderLeftWidth: '3px',
  };

  return (
    <div
      className={cn(
        "absolute left-0.5 right-0.5 rounded px-1 py-0.5 text-xs cursor-pointer hover:opacity-80 transition-opacity overflow-hidden pointer-events-auto",
        event.is_completed && "opacity-60"
      )}
      style={{
        ...eventStyle,
        top: `${topPx}px`,
        height: `${heightPx}px`,
        minHeight: '24px',
      }}
      onClick={(e) => {
        e.stopPropagation();
        onEventClick(event.id);
      }}
    >
      <div className={cn(
        "flex items-start gap-1",
        event.is_completed && "line-through"
      )}>
        {event.is_recommendation && (
          <Lightbulb className="h-3 w-3 flex-shrink-0 mt-0.5" />
        )}
        {event.is_completed && (
          <Check className="h-3 w-3 flex-shrink-0 mt-0.5" />
        )}
        <div className="flex flex-col min-w-0">
          <span className="truncate font-medium">
            {format(startTime, 'HH:mm')} {event.title}
          </span>
          {heightPx > 40 && event.end_time && (
            <span className="text-[10px] opacity-70">
              → {format(parseISO(event.end_time), 'HH:mm')}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

function getEventHeight(
  event: CalendarEvent & { category: EventCategory | null }, 
  hourHeight: number
): number {
  const startDate = parseISO(event.start_time);
  const endDate = event.end_time ? parseISO(event.end_time) : startDate;
  
  const durationMinutes = differenceInMinutes(endDate, startDate);
  
  if (durationMinutes <= 0) {
    return hourHeight;
  }
  
  const heightPx = (durationMinutes / 60) * hourHeight;
  return Math.max(heightPx, 24);
}
