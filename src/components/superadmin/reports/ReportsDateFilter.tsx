import { useSuperadminT } from "@/hooks/useSuperadminT";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, X } from "lucide-react";
import { format, subDays } from "date-fns";
import { nb, enUS, sv } from "date-fns/locale";
import { cn } from "@/lib/utils";
import type { DateRange } from "react-day-picker";

interface ReportsDateFilterProps {
  dateRange: DateRange | undefined;
  setDateRange: (range: DateRange | undefined) => void;
}

export const ReportsDateFilter = ({ dateRange, setDateRange }: ReportsDateFilterProps) => {
  const { t, i18n } = useSuperadminT();

  const getLocale = () => {
    switch (i18n.language) {
      case "no":
        return nb;
      case "sv":
        return sv;
      default:
        return enUS;
    }
  };

  const setPreset = (days: number | null) => {
    if (days === null) {
      setDateRange(undefined);
    } else {
      setDateRange({
        from: subDays(new Date(), days),
        to: new Date(),
      });
    }
  };

  const isPresetActive = (days: number) => {
    return (
      dateRange?.from &&
      format(dateRange.from, "yyyy-MM-dd") === format(subDays(new Date(), days), "yyyy-MM-dd")
    );
  };

  return (
    <Card>
      <CardContent className="py-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-muted-foreground">
            {t("reports.filter.period")}:
          </span>
          <div className="flex flex-wrap gap-2">
            <Button
              variant={!dateRange?.from ? "default" : "outline"}
              size="sm"
              onClick={() => setPreset(null)}
            >
              {t("reports.filter.all")}
            </Button>
            <Button
              variant={isPresetActive(7) ? "default" : "outline"}
              size="sm"
              onClick={() => setPreset(7)}
            >
              {t("reports.filter.last7Days")}
            </Button>
            <Button
              variant={isPresetActive(30) ? "default" : "outline"}
              size="sm"
              onClick={() => setPreset(30)}
            >
              {t("reports.filter.last30Days")}
            </Button>
            <Button
              variant={isPresetActive(90) ? "default" : "outline"}
              size="sm"
              onClick={() => setPreset(90)}
            >
              {t("reports.filter.last90Days")}
            </Button>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <CalendarIcon className="h-4 w-4" />
                  {dateRange?.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, "dd.MM.yy")} - {format(dateRange.to, "dd.MM.yy")}
                      </>
                    ) : (
                      format(dateRange.from, "dd.MM.yyyy")
                    )
                  ) : (
                     t("reports.filter.selectPeriod")
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                  mode="range"
                  selected={dateRange}
                  onSelect={setDateRange}
                  numberOfMonths={2}
                  locale={getLocale()}
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>
            {dateRange?.from && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setDateRange(undefined)}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
        {dateRange?.from && (
          <p className="text-xs text-muted-foreground mt-2">
            {t("reports.filter.showingDataFrom", {
              from: format(dateRange.from, "d. MMMM yyyy", { locale: getLocale() }),
              to: dateRange.to
                ? format(dateRange.to, "d. MMMM yyyy", { locale: getLocale() })
                : "",
            })}
          </p>
        )}
      </CardContent>
    </Card>
  );
};
