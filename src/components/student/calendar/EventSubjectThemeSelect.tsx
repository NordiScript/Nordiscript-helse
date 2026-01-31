import { useState, useMemo, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { BookOpen, Layers, ChevronDown } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { useStudentSubjectsManagement, StudentSubject } from "@/hooks/student/useStudentSubjectsManagement";
import { useStudentThemesManagement, StudentTheme } from "@/hooks/student/useStudentThemesManagement";

interface EventSubjectThemeSelectProps {
  subjectId: string | null;
  themeId: string | null;
  onSubjectChange: (subjectId: string | null, subjectName?: string) => void;
  onThemeChange: (themeId: string | null, themeName?: string) => void;
}

export const EventSubjectThemeSelect = ({
  subjectId,
  themeId,
  onSubjectChange,
  onThemeChange,
}: EventSubjectThemeSelectProps) => {
  const { t } = useTranslation();
  const [subjectOpen, setSubjectOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);

  const { subjects } = useStudentSubjectsManagement();
  const { themes } = useStudentThemesManagement(subjectId || undefined);

  const selectedSubject = useMemo(() => {
    return subjects.find(s => s.id === subjectId);
  }, [subjects, subjectId]);

  const selectedTheme = useMemo(() => {
    return themes.find(t => t.id === themeId);
  }, [themes, themeId]);

  // Clear theme when subject changes
  useEffect(() => {
    if (subjectId && themeId) {
      const themeExists = themes.some(t => t.id === themeId);
      if (!themeExists) {
        onThemeChange(null);
      }
    }
  }, [subjectId, themes, themeId, onThemeChange]);

  const handleSubjectSelect = (subject: StudentSubject | null) => {
    if (subject) {
      onSubjectChange(subject.id, subject.name);
    } else {
      onSubjectChange(null);
      onThemeChange(null);
    }
    setSubjectOpen(false);
  };

  const handleThemeSelect = (theme: StudentTheme | null) => {
    if (theme) {
      onThemeChange(theme.id, theme.name);
    } else {
      onThemeChange(null);
    }
    setThemeOpen(false);
  };

  return (
    <div className="space-y-3">
      <Label>{t('studentCalendar.subjectTheme')}</Label>
      <div className="flex gap-2">
        {/* Subject selector */}
        <Popover open={subjectOpen} onOpenChange={setSubjectOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={subjectOpen}
              className={cn(
                "flex-1 justify-between",
                !subjectId && "text-muted-foreground"
              )}
            >
              <div className="flex items-center gap-2 truncate">
                <BookOpen className="h-4 w-4 shrink-0" />
                <span className="truncate">
                  {selectedSubject?.name || t('studentCalendar.selectSubject')}
                </span>
              </div>
              <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[200px] p-0" align="start">
            <Command>
              <CommandInput placeholder={t('studentCalendar.searchSubject')} />
              <CommandList>
                <CommandEmpty>{t('studentCalendar.noSubjectsFound')}</CommandEmpty>
                <CommandGroup>
                  {subjectId && (
                    <CommandItem
                      onSelect={() => handleSubjectSelect(null)}
                      className="text-muted-foreground"
                    >
                      {t('studentCalendar.clearSubject')}
                    </CommandItem>
                  )}
                  {subjects.map((subject) => (
                    <CommandItem
                      key={subject.id}
                      value={subject.name}
                      onSelect={() => handleSubjectSelect(subject)}
                    >
                      <div 
                        className="w-3 h-3 rounded-full mr-2"
                        style={{ backgroundColor: subject.color || '#6366f1' }}
                      />
                      {subject.name}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>

        {/* Theme selector */}
        <Popover open={themeOpen} onOpenChange={setThemeOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={themeOpen}
              disabled={!subjectId}
              className={cn(
                "flex-1 justify-between",
                !themeId && "text-muted-foreground"
              )}
            >
              <div className="flex items-center gap-2 truncate">
                <Layers className="h-4 w-4 shrink-0" />
                <span className="truncate">
                  {!subjectId 
                    ? t('studentCalendar.selectSubjectFirst')
                    : selectedTheme?.name || t('studentCalendar.selectTheme')
                  }
                </span>
              </div>
              <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[200px] p-0" align="start">
            <Command>
              <CommandInput placeholder={t('studentCalendar.searchTheme')} />
              <CommandList>
                <CommandEmpty>{t('studentCalendar.noThemesFound')}</CommandEmpty>
                <CommandGroup>
                  {themeId && (
                    <CommandItem
                      onSelect={() => handleThemeSelect(null)}
                      className="text-muted-foreground"
                    >
                      {t('studentCalendar.clearTheme')}
                    </CommandItem>
                  )}
                  {themes.map((theme) => (
                    <CommandItem
                      key={theme.id}
                      value={theme.name}
                      onSelect={() => handleThemeSelect(theme)}
                    >
                      {theme.color && (
                        <div 
                          className="w-3 h-3 rounded-full mr-2"
                          style={{ backgroundColor: theme.color }}
                        />
                      )}
                      {theme.name}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
};