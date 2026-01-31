import { useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { format, isBefore, startOfDay } from "date-fns";
import { nb, enUS, sv } from "date-fns/locale";
import { CalendarClock, AlertTriangle, Plus, X, BookOpen, Layers, ChevronDown, Tag, Palette, FileText, Clock } from "lucide-react";
// Card imports removed - using flat design
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/useAuth";
import { useImportantDates } from "@/hooks/useImportantDates";
import { useEventCategories } from "@/hooks/useStudentCalendar";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import { useStudentButtonStyles } from "@/hooks/useStudentButtonStyles";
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
import { toast } from "sonner";
import { useStudentSubjectsManagement } from "@/hooks/student/useStudentSubjectsManagement";
import { useStudentThemesManagement, useAllStudentThemes } from "@/hooks/student/useStudentThemesManagement";
import { ImportantDateItem } from "./ImportantDateItem";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CUSTOM_CATEGORY_COLORS } from "@/components/student/calendar/categoryColors";

export const StudentImportantDates = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const buttonStyles = useStudentButtonStyles();
  const {
    importantDates, 
    thisWeekDates, 
    isLoading, 
    createImportantDate,
    updateImportantDate,
    deleteImportantDate,
    toggleComplete 
  } = useImportantDates(user?.id);

  const { data: categories = [], createCategory } = useEventCategories(user?.id);

  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDate, setNewDate] = useState<Date | undefined>(undefined);
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [themeId, setThemeId] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [newDescription, setNewDescription] = useState("");
  const [newIsAllDay, setNewIsAllDay] = useState(true);
  const [newStartTime, setNewStartTime] = useState("09:00");
  const [newEndTime, setNewEndTime] = useState("10:00");
  const [subjectOpen, setSubjectOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryColor, setNewCategoryColor] = useState(CUSTOM_CATEGORY_COLORS[0]);

  const { subjects } = useStudentSubjectsManagement();
  const { themes } = useStudentThemesManagement(subjectId || undefined);
  const { allThemes } = useAllStudentThemes();

  const selectedSubject = subjects.find(s => s.id === subjectId);
  const selectedTheme = themes.find(t => t.id === themeId);
  const selectedCategory = categories.find(c => c.id === categoryId);

  const handleSubjectChange = useCallback((id: string | null) => {
    setSubjectId(id);
    if (!id) setThemeId(null);
  }, []);

  const handleThemeChange = useCallback((id: string | null) => {
    setThemeId(id);
  }, []);

  const getLocale = () => {
    if (i18n.language === 'en') return enUS;
    if (i18n.language === 'sv') return sv;
    return nb;
  };

  const handleAdd = async () => {
    if (!newTitle.trim() || !newDate) {
      toast.error(t('studentDashboard.importantDates.fillBoth'));
      return;
    }

    try {
      await createImportantDate.mutateAsync({
        title: newTitle.trim(),
        date: newDate,
        subject_id: subjectId,
        theme_id: themeId,
        category_id: categoryId,
        description: newDescription || null,
        is_all_day: newIsAllDay,
        start_time: newIsAllDay ? undefined : newStartTime,
        end_time: newIsAllDay ? undefined : newEndTime,
      });
      // Reset all form fields
      setNewTitle("");
      setNewDate(undefined);
      setSubjectId(null);
      setThemeId(null);
      setCategoryId(null);
      setNewDescription("");
      setNewIsAllDay(true);
      setNewStartTime("09:00");
      setNewEndTime("10:00");
      setIsAdding(false);
      toast.success(t('studentDashboard.importantDates.added'));
    } catch {
      toast.error(t('studentDashboard.importantDates.addError'));
    }
  };

  const handleAddNewCategory = async () => {
    if (!newCategoryName.trim()) return;
    
    try {
      const result = await createCategory.mutateAsync({ 
        name: newCategoryName.trim(), 
        color: newCategoryColor 
      });
      if (result?.id) {
        setCategoryId(result.id);
      }
      setNewCategoryName("");
      setNewCategoryColor(CUSTOM_CATEGORY_COLORS[0]);
      setIsAddingCategory(false);
    } catch {
      toast.error(t('studentCalendar.categoryCreateError'));
    }
  };

  const handleToggleComplete = async (eventId: string, isCompleted: boolean) => {
    try {
      await toggleComplete.mutateAsync({ eventId, isCompleted: !isCompleted });
    } catch {
      toast.error(t('studentDashboard.importantDates.updateError'));
    }
  };

  const handleUpdateTitle = async (eventId: string, newTitle: string) => {
    try {
      await updateImportantDate.mutateAsync({ id: eventId, title: newTitle });
    } catch {
      toast.error(t('studentDashboard.importantDates.updateError'));
    }
  };

  const handleUpdateEvent = async (eventId: string, updates: { 
    subject_id?: string | null; 
    theme_id?: string | null;
    date?: Date;
    category_id?: string | null;
    description?: string | null;
    start_time?: string;
    end_time?: string;
    is_all_day?: boolean;
  }) => {
    try {
      await updateImportantDate.mutateAsync({ id: eventId, ...updates });
    } catch {
      toast.error(t('studentDashboard.importantDates.updateError'));
    }
  };

  const handleCreateCategory = async (name: string, color: string): Promise<string | null> => {
    try {
      const result = await createCategory.mutateAsync({ name, color });
      return result?.id || null;
    } catch {
      return null;
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    try {
      await deleteImportantDate.mutateAsync(eventId);
      toast.success(t('studentDashboard.importantDates.deleted'));
    } catch {
      toast.error(t('studentDashboard.importantDates.deleteError'));
    }
  };

  // Get themes for a specific subject (for inline editing)
  const getThemesForSubject = (subjectId: string | null) => {
    if (!subjectId) return [];
    return allThemes.filter(t => t.subject_id === subjectId);
  };

  const today = startOfDay(new Date());

  if (isLoading) {
    return (
      <div>
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-4">
          <CalendarClock className="h-4 w-4 text-primary" strokeWidth={1.5} />
          {t('studentDashboard.importantDates.title')}
        </h3>
        <div className="h-32 animate-pulse bg-muted/20 border border-border rounded-lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <CalendarClock className="h-4 w-4 text-primary" strokeWidth={1.5} />
          {t('studentDashboard.importantDates.title')}
        </h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsAdding(!isAdding)}
          className={cn(
            "h-8 px-2",
            buttonStyles.isStudent && "bg-white shadow-sm text-[#1A3D2E] hover:!bg-[hsl(168,42%,36%,0.12)] hover:!border-[hsl(168,42%,36%,0.25)]"
          )}
        >
          {isAdding ? (
            <X className="h-4 w-4" strokeWidth={1.5} />
          ) : (
            <Plus className="h-4 w-4" strokeWidth={1.5} />
          )}
        </Button>
      </div>
      
      <div className="space-y-4">
        {/* This week's deadlines */}
        {thisWeekDates.length > 0 && (
          <div className="p-3 rounded-md bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-800/30">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span className="text-sm font-medium text-amber-700 dark:text-amber-300">
                {t('studentDashboard.importantDates.thisWeek')}
              </span>
            </div>
            <ul className="space-y-1.5">
              {thisWeekDates.map((event) => {
                const eventDate = new Date(event.start_time);
                const isPast = isBefore(eventDate, today);
                
                  return (
                    <ImportantDateItem
                      key={event.id}
                      event={event}
                      isPast={isPast}
                      showFullDate
                      onToggleComplete={handleToggleComplete}
                      onUpdateTitle={handleUpdateTitle}
                      onUpdateEvent={handleUpdateEvent}
                      onDeleteEvent={handleDeleteEvent}
                      subjects={subjects}
                      themes={getThemesForSubject(event.subject_id)}
                      categories={categories}
                      onCreateCategory={handleCreateCategory}
                      isCategoryCreating={createCategory.isPending}
                    />
                  );
              })}
            </ul>
          </div>
        )}

        {/* Add new important date */}
        {isAdding && (
          <div className="p-3 rounded-md border border-border/60 bg-muted/20 space-y-3">
            <Input
              placeholder={t('studentDashboard.importantDates.titlePlaceholder')}
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="h-9"
            />
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal h-9",
                    !newDate && "text-muted-foreground"
                  )}
                >
                  <CalendarClock className="mr-2 h-4 w-4" />
                  {newDate 
                    ? format(newDate, 'PPP', { locale: getLocale() })
                    : t('studentDashboard.importantDates.selectDate')
                  }
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={newDate}
                  onSelect={setNewDate}
                  initialFocus
                  disabled={(date) => isBefore(date, today)}
                  className="pointer-events-auto"
                />
              </PopoverContent>
            </Popover>

            {/* All day toggle */}
            <div className="flex items-center justify-between py-1">
              <Label htmlFor="new-all-day" className="text-sm">
                {t('studentCalendar.allDay')}
              </Label>
              <Switch
                id="new-all-day"
                checked={newIsAllDay}
                onCheckedChange={setNewIsAllDay}
              />
            </div>

            {/* Time inputs */}
            {!newIsAllDay && (
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="new-start-time" className="text-xs">
                    {t('studentCalendar.startTime')}
                  </Label>
                  <div className="relative">
                    <Clock className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                    <Input
                      id="new-start-time"
                      type="time"
                      value={newStartTime}
                      onChange={(e) => setNewStartTime(e.target.value)}
                      className="h-8 text-xs pl-7"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="new-end-time" className="text-xs">
                    {t('studentCalendar.endTime')}
                  </Label>
                  <div className="relative">
                    <Clock className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                    <Input
                      id="new-end-time"
                      type="time"
                      value={newEndTime}
                      onChange={(e) => setNewEndTime(e.target.value)}
                      className="h-8 text-xs pl-7"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Subject & Theme selectors */}
            <div className="flex gap-2">
              {/* Subject selector */}
              <Popover open={subjectOpen} onOpenChange={setSubjectOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className={cn(
                      "flex-1 justify-between h-9 text-sm",
                      !subjectId && "text-muted-foreground"
                    )}
                  >
                    <div className="flex items-center gap-1.5 truncate">
                      <BookOpen className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">
                        {selectedSubject?.name || t('studentDashboard.importantDates.selectSubject')}
                      </span>
                    </div>
                    <ChevronDown className="h-3 w-3 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[180px] p-0" align="start">
                  <Command>
                    <CommandInput placeholder={t('studentDashboard.importantDates.searchSubject')} />
                    <CommandList>
                      <CommandEmpty>{t('studentDashboard.importantDates.noSubjects')}</CommandEmpty>
                      <CommandGroup>
                        {subjectId && (
                          <CommandItem
                            onSelect={() => {
                              handleSubjectChange(null);
                              setSubjectOpen(false);
                            }}
                            className="text-muted-foreground"
                          >
                            {t('studentDashboard.importantDates.clearSelection')}
                          </CommandItem>
                        )}
                        {subjects.map((subject) => (
                          <CommandItem
                            key={subject.id}
                            value={subject.name}
                            onSelect={() => {
                              handleSubjectChange(subject.id);
                              setSubjectOpen(false);
                            }}
                          >
                            <div 
                              className="w-2.5 h-2.5 rounded-full mr-2"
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
                    disabled={!subjectId}
                    className={cn(
                      "flex-1 justify-between h-9 text-sm",
                      !themeId && "text-muted-foreground"
                    )}
                  >
                    <div className="flex items-center gap-1.5 truncate">
                      <Layers className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">
                        {!subjectId 
                          ? t('studentDashboard.importantDates.selectSubjectFirst')
                          : selectedTheme?.name || t('studentDashboard.importantDates.selectTheme')
                        }
                      </span>
                    </div>
                    <ChevronDown className="h-3 w-3 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[180px] p-0" align="start">
                  <Command>
                    <CommandInput placeholder={t('studentDashboard.importantDates.searchTheme')} />
                    <CommandList>
                      <CommandEmpty>{t('studentDashboard.importantDates.noThemes')}</CommandEmpty>
                      <CommandGroup>
                        {themeId && (
                          <CommandItem
                            onSelect={() => {
                              handleThemeChange(null);
                              setThemeOpen(false);
                            }}
                            className="text-muted-foreground"
                          >
                            {t('studentDashboard.importantDates.clearSelection')}
                          </CommandItem>
                        )}
                        {themes.map((theme) => (
                          <CommandItem
                            key={theme.id}
                            value={theme.name}
                            onSelect={() => {
                              handleThemeChange(theme.id);
                              setThemeOpen(false);
                            }}
                          >
                            {theme.color && (
                              <div 
                                className="w-2.5 h-2.5 rounded-full mr-2"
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

            {/* Category selector */}
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Tag className="h-3 w-3" />
                {t('studentCalendar.category')}
              </Label>
              {!isAddingCategory ? (
                <Select 
                  value={categoryId || "none"} 
                  onValueChange={(val) => {
                    if (val === "add_new") {
                      setIsAddingCategory(true);
                    } else {
                      setCategoryId(val === "none" ? null : val);
                    }
                  }}
                >
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue placeholder={t('studentCalendar.selectCategory')}>
                      {selectedCategory ? (
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: selectedCategory.color }}
                          />
                          {selectedCategory.name}
                        </div>
                      ) : (
                        t('studentCalendar.selectCategory')
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">
                      <span className="text-muted-foreground">{t('studentDashboard.importantDates.clearSelection')}</span>
                    </SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: cat.color }}
                          />
                          {cat.name}
                        </div>
                      </SelectItem>
                    ))}
                    <SelectItem value="add_new">
                      <div className="flex items-center gap-2 text-primary">
                        <Plus className="h-3.5 w-3.5" />
                        {t('studentCalendar.addCategory')}
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <div className="space-y-2 p-2 border border-border/60 rounded-md bg-muted/20">
                  <Input
                    placeholder={t('studentCalendar.categoryNamePlaceholder')}
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    className="h-8 text-sm"
                  />
                  <div className="flex items-center gap-1.5">
                    <Palette className="h-3.5 w-3.5 text-muted-foreground" />
                    <div className="flex gap-1 flex-wrap">
                      {CUSTOM_CATEGORY_COLORS.slice(0, 8).map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setNewCategoryColor(color)}
                          className={cn(
                            "w-5 h-5 rounded-full border-2 transition-all",
                            newCategoryColor === color ? "border-foreground scale-110" : "border-transparent"
                          )}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "h-7 text-xs",
                        buttonStyles.isStudent && "bg-white shadow-sm text-[#1A3D2E] hover:!bg-[hsl(168,42%,36%,0.12)] hover:!border-[hsl(168,42%,36%,0.25)]"
                      )}
                      onClick={() => {
                        setIsAddingCategory(false);
                        setNewCategoryName("");
                      }}
                    >
                      {t('common.cancel', { ns: 'common-core' })}
                    </Button>
                    <Button
                      size="sm"
                      className={cn(
                        "h-7 text-xs",
                        buttonStyles.isStudent && "!bg-[hsl(168,42%,36%,0.12)] !border-[hsl(168,42%,36%,0.25)] text-[#1A3D2E] hover:!bg-[hsl(168,42%,36%,0.2)]"
                      )}
                      onClick={handleAddNewCategory}
                      disabled={!newCategoryName.trim() || createCategory.isPending}
                    >
                      {t('studentCalendar.addCategory')}
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                <FileText className="h-3 w-3" />
                {t('studentCalendar.description')}
              </Label>
              <Textarea
                placeholder={t('studentCalendar.descriptionPlaceholder')}
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                className="min-h-[60px] text-sm resize-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  buttonStyles.isStudent && "bg-white shadow-sm text-[#1A3D2E] hover:!bg-[hsl(168,42%,36%,0.12)] hover:!border-[hsl(168,42%,36%,0.25)]"
                )}
                onClick={() => {
                  setIsAdding(false);
                  setNewTitle("");
                  setNewDate(undefined);
                  setSubjectId(null);
                  setThemeId(null);
                  setCategoryId(null);
                  setNewDescription("");
                  setNewIsAllDay(true);
                  setNewStartTime("09:00");
                  setNewEndTime("10:00");
                }}
              >
                {t('common.cancel', { ns: 'common-core' })}
              </Button>
              <Button
                size="sm"
                className={cn(
                  buttonStyles.isStudent && "!bg-[hsl(168,42%,36%,0.12)] !border-[hsl(168,42%,36%,0.25)] text-[#1A3D2E] hover:!bg-[hsl(168,42%,36%,0.2)]"
                )}
                onClick={handleAdd}
                disabled={createImportantDate.isPending}
              >
                {t('studentDashboard.importantDates.addButton')}
              </Button>
            </div>
          </div>
        )}

        {/* All upcoming important dates */}
        {importantDates.length > 0 ? (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
              {t('studentDashboard.importantDates.upcoming')}
            </p>
            <ul className="space-y-1.5">
              {importantDates.slice(0, 5).map((event) => (
                <ImportantDateItem
                  key={event.id}
                  event={event}
                  onToggleComplete={handleToggleComplete}
                  onUpdateTitle={handleUpdateTitle}
                  onUpdateEvent={handleUpdateEvent}
                  onDeleteEvent={handleDeleteEvent}
                  subjects={subjects}
                  themes={getThemesForSubject(event.subject_id)}
                  categories={categories}
                  onCreateCategory={handleCreateCategory}
                  isCategoryCreating={createCategory.isPending}
                />
              ))}
            </ul>
          </div>
        ) : !isAdding && (
          <p className="text-sm text-muted-foreground text-center py-4">
            {t('studentDashboard.importantDates.noUpcoming')}
          </p>
        )}
      </div>
    </div>
  );
};
