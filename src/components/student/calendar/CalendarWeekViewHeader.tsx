import { format, isToday } from "date-fns";
import { Locale } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface CalendarWeekViewHeaderProps {
  weekDays: Date[];
  dateLocale: Locale;
}

export const CalendarWeekViewHeader = ({ 
  weekDays, 
  dateLocale 
}: CalendarWeekViewHeaderProps) => {
  return (
    <div className="min-w-[700px] flex-shrink-0">
      <div className="grid grid-cols-[60px_repeat(7,1fr)] border-b border-border/60">
        <div className="p-2 text-xs text-muted-foreground"></div>
        {weekDays.map((day) => (
          <div
            key={day.toISOString()}
            className={cn(
              "p-2 text-center border-l border-border/40",
              isToday(day) && "bg-primary/5"
            )}
          >
            <div className="text-xs text-muted-foreground capitalize">
              {format(day, 'EEE', { locale: dateLocale })}
            </div>
            <div className={cn(
              "text-lg font-semibold",
              isToday(day) && "text-primary"
            )}>
              {format(day, 'd')}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
