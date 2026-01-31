import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import { CalendarIcon, Clock, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { getDateLocale } from "@/lib/formatUtils";

interface EventDateTimePickerProps {
  date: Date;
  onDateChange: (date: Date) => void;
  startTime: string;
  onStartTimeChange: (time: string) => void;
  endTime: string;
  onEndTimeChange: (time: string) => void;
  isAllDay: boolean;
  onIsAllDayChange: (value: boolean) => void;
  isImportant: boolean;
  onIsImportantChange: (value: boolean) => void;
}

export const EventDateTimePicker = ({
  date,
  onDateChange,
  startTime,
  onStartTimeChange,
  endTime,
  onEndTimeChange,
  isAllDay,
  onIsAllDayChange,
  isImportant,
  onIsImportantChange,
}: EventDateTimePickerProps) => {
  const { t, i18n } = useTranslation();
  const dateLocale = getDateLocale(i18n.language);

  return (
    <div className="space-y-4">
      {/* Date */}
      <div className="space-y-2">
        <Label>{t('studentCalendar.date')}</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-full justify-start text-left font-normal",
                !date && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {date ? format(date, 'PPP', { locale: dateLocale }) : t('studentCalendar.pickDate')}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={date}
              onSelect={(d) => d && onDateChange(d)}
              initialFocus
              className="pointer-events-auto"
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* All day toggle */}
      <div className="flex items-center justify-between">
        <Label htmlFor="all-day">{t('studentCalendar.allDay')}</Label>
        <Switch
          id="all-day"
          checked={isAllDay}
          onCheckedChange={onIsAllDayChange}
        />
      </div>

      {/* Important date toggle */}
      <div className="flex items-center justify-between">
        <Label htmlFor="important" className="flex items-center gap-2">
          <Star className={cn("h-4 w-4", isImportant && "text-amber-500 fill-amber-500")} />
          {t('studentCalendar.importantDate')}
        </Label>
        <Switch
          id="important"
          checked={isImportant}
          onCheckedChange={onIsImportantChange}
        />
      </div>

      {/* Time inputs */}
      {!isAllDay && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="start-time">{t('studentCalendar.startTime')}</Label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="start-time"
                type="time"
                value={startTime}
                onChange={(e) => onStartTimeChange(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="end-time">{t('studentCalendar.endTime')}</Label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="end-time"
                type="time"
                value={endTime}
                onChange={(e) => onEndTimeChange(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
