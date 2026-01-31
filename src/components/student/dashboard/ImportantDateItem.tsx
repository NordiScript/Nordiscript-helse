import { useState, useRef, useEffect } from "react";
import { format } from "date-fns";
import { nb, enUS, sv } from "date-fns/locale";
import { Check, ChevronDown, ChevronUp, Trash2, CalendarClock, BookOpen, Layers, Tag, Plus, Palette, FileText, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import type { ImportantDate } from "@/hooks/useImportantDates";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { EventCategory } from "@/hooks/useStudentCalendar";
import { CUSTOM_CATEGORY_COLORS } from "@/components/student/calendar/categoryColors";

interface Subject {
  id: string;
  name: string;
  color: string;
}

interface Theme {
  id: string;
  name: string;
  color: string | null;
}

interface ImportantDateItemProps {
  event: ImportantDate;
  isPast?: boolean;
  showFullDate?: boolean;
  onToggleComplete: (eventId: string, isCompleted: boolean) => void;
  onUpdateTitle: (eventId: string, newTitle: string) => void;
  onUpdateEvent?: (eventId: string, updates: { 
    subject_id?: string | null; 
    theme_id?: string | null;
    date?: Date;
    category_id?: string | null;
    description?: string | null;
    start_time?: string;
    end_time?: string;
    is_all_day?: boolean;
  }) => void;
  onDeleteEvent?: (eventId: string) => void;
  subjects?: Subject[];
  themes?: Theme[];
  categories?: EventCategory[];
  onCreateCategory?: (name: string, color: string) => Promise<string | null>;
  isCategoryCreating?: boolean;
}

export const ImportantDateItem = ({
  event,
  isPast = false,
  showFullDate = false,
  onToggleComplete,
  onUpdateTitle,
  onUpdateEvent,
  onDeleteEvent,
  subjects = [],
  themes = [],
  categories = [],
  onCreateCategory,
  isCategoryCreating = false,
}: ImportantDateItemProps) => {
  const { t, i18n } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [editValue, setEditValue] = useState(event.title);
  const [subjectOpen, setSubjectOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryColor, setNewCategoryColor] = useState(CUSTOM_CATEGORY_COLORS[0]);
  const [localDescription, setLocalDescription] = useState(event.description || "");
  const [localIsAllDay, setLocalIsAllDay] = useState(event.is_all_day ?? true);
  const [localStartTime, setLocalStartTime] = useState(() => {
    if (event.is_all_day) return "09:00";
    return format(new Date(event.start_time), 'HH:mm');
  });
  const [localEndTime, setLocalEndTime] = useState(() => {
    if (event.is_all_day || !event.end_time) return "10:00";
    return format(new Date(event.end_time), 'HH:mm');
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const descriptionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const eventDate = new Date(event.start_time);

  const getLocale = () => {
    if (i18n.language === 'en') return enUS;
    if (i18n.language === 'sv') return sv;
    return nb;
  };

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleTitleClick = () => {
    if (!event.is_completed) {
      setIsEditing(true);
      setEditValue(event.title);
    }
  };

  const handleBlur = () => {
    setIsEditing(false);
    if (editValue.trim() && editValue.trim() !== event.title) {
      onUpdateTitle(event.id, editValue.trim());
    } else {
      setEditValue(event.title);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      inputRef.current?.blur();
    } else if (e.key === 'Escape') {
      setEditValue(event.title);
      setIsEditing(false);
    }
  };

  const handleSubjectChange = (subjectId: string | null) => {
    onUpdateEvent?.(event.id, { 
      subject_id: subjectId,
      theme_id: subjectId ? event.theme_id : null // Clear theme if subject is cleared
    });
    setSubjectOpen(false);
  };

  const handleThemeChange = (themeId: string | null) => {
    onUpdateEvent?.(event.id, { theme_id: themeId });
    setThemeOpen(false);
  };

  const handleDateChange = (date: Date | undefined) => {
    if (date) {
      onUpdateEvent?.(event.id, { date });
    }
  };

  const handleCategoryChange = (categoryId: string) => {
    onUpdateEvent?.(event.id, { category_id: categoryId || null });
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim() || !onCreateCategory) return;
    
    const newId = await onCreateCategory(newCategoryName.trim(), newCategoryColor);
    if (newId) {
      onUpdateEvent?.(event.id, { category_id: newId });
      setNewCategoryName("");
      setIsAddingCategory(false);
    }
  };

  const handleDescriptionChange = (value: string) => {
    setLocalDescription(value);
    
    // Debounce the update
    if (descriptionTimeoutRef.current) {
      clearTimeout(descriptionTimeoutRef.current);
    }
    descriptionTimeoutRef.current = setTimeout(() => {
      onUpdateEvent?.(event.id, { description: value || null });
    }, 500);
  };

  const handleIsAllDayChange = (checked: boolean) => {
    setLocalIsAllDay(checked);
    onUpdateEvent?.(event.id, { is_all_day: checked });
  };

  const handleStartTimeChange = (time: string) => {
    setLocalStartTime(time);
    onUpdateEvent?.(event.id, { start_time: time });
  };

  const handleEndTimeChange = (time: string) => {
    setLocalEndTime(time);
    onUpdateEvent?.(event.id, { end_time: time });
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (descriptionTimeoutRef.current) {
        clearTimeout(descriptionTimeoutRef.current);
      }
    };
  }, []);

  // Get subject/theme/category for badge display
  const subjectData = event.subject;
  const themeData = event.theme;
  const categoryData = event.category;
  const filteredThemes = themes.filter(t => t.id && (!event.subject_id || themes.some(th => th.id === t.id)));

  return (
    <li className="flex flex-col">
      <div className={cn(
        "flex items-center gap-2 text-sm group",
        event.is_completed && "line-through opacity-60"
      )}>
        {/* Checkbox */}
        <button
          onClick={() => onToggleComplete(event.id, event.is_completed)}
          className={cn(
            "w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition-colors",
            event.is_completed 
              ? "bg-primary border-primary text-primary-foreground" 
              : "border-muted-foreground/30 hover:border-primary"
          )}
        >
          {event.is_completed && <Check className="h-3 w-3" />}
        </button>

        {/* Date */}
        <span className={cn(
          "font-medium flex-shrink-0",
          isPast && !event.is_completed ? "text-destructive" : "text-muted-foreground"
        )}>
          {showFullDate 
            ? format(eventDate, 'EEE d. MMM', { locale: getLocale() })
            : format(eventDate, 'd. MMM', { locale: getLocale() })
          }
        </span>

        {/* Title - editable */}
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className="flex-1 min-w-0 bg-transparent border-b border-primary outline-none text-sm py-0.5"
          />
        ) : (
          <span 
            onClick={handleTitleClick}
            className={cn(
              "flex-1 min-w-0 truncate",
              !event.is_completed && "cursor-text hover:text-foreground/80"
            )}
          >
            {event.title}
          </span>
        )}

        {/* Subject/Theme/Category badges - glassmorphism style */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {categoryData && (
            <span 
              className="px-2 py-0.5 text-[10px] font-medium rounded-md backdrop-blur-sm truncate max-w-[100px]"
              style={{ 
                backgroundColor: `${categoryData.color || '#6366f1'}20`,
                color: categoryData.color || '#6366f1'
              }}
              title={categoryData.name}
            >
              {categoryData.name}
            </span>
          )}
          {themeData && (
            <span 
              className="px-2 py-0.5 text-[10px] font-medium rounded-md backdrop-blur-sm truncate max-w-[100px]"
              style={{ 
                backgroundColor: `${themeData.color || subjectData?.color || '#6366f1'}20`,
                color: themeData.color || subjectData?.color || '#6366f1'
              }}
              title={themeData.name}
            >
              {themeData.name}
            </span>
          )}
          {subjectData && !themeData && (
            <span 
              className="px-2 py-0.5 text-[10px] font-medium rounded-md backdrop-blur-sm truncate max-w-[100px]"
              style={{ 
                backgroundColor: `${subjectData.color || '#6366f1'}20`,
                color: subjectData.color || '#6366f1'
              }}
              title={subjectData.name}
            >
              {subjectData.name}
            </span>
          )}
        </div>

        {/* Expand/Collapse button */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1 rounded hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors opacity-0 group-hover:opacity-100"
        >
          {isExpanded ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {/* Expandable edit panel */}
      {isExpanded && (
        <div className="mt-2 ml-6 p-3 rounded-md bg-muted/30 border border-border/50 space-y-3 animate-fade-in">
          {/* Date and Time row */}
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {/* Date picker */}
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5">
                    <CalendarClock className="h-3.5 w-3.5" />
                    {format(eventDate, 'd. MMM yyyy', { locale: getLocale() })}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={eventDate}
                    onSelect={handleDateChange}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* All day toggle */}
            <div className="flex items-center justify-between py-1">
              <Label htmlFor={`all-day-${event.id}`} className="text-xs">
                {t('studentCalendar.allDay')}
              </Label>
              <Switch
                id={`all-day-${event.id}`}
                checked={localIsAllDay}
                onCheckedChange={handleIsAllDayChange}
              />
            </div>

            {/* Time inputs */}
            {!localIsAllDay && (
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label htmlFor={`start-time-${event.id}`} className="text-xs">
                    {t('studentCalendar.startTime')}
                  </Label>
                  <div className="relative">
                    <Clock className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                    <Input
                      id={`start-time-${event.id}`}
                      type="time"
                      value={localStartTime}
                      onChange={(e) => handleStartTimeChange(e.target.value)}
                      className="h-8 text-xs pl-7"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label htmlFor={`end-time-${event.id}`} className="text-xs">
                    {t('studentCalendar.endTime')}
                  </Label>
                  <div className="relative">
                    <Clock className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                    <Input
                      id={`end-time-${event.id}`}
                      type="time"
                      value={localEndTime}
                      onChange={(e) => handleEndTimeChange(e.target.value)}
                      className="h-8 text-xs pl-7"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Popover open={subjectOpen} onOpenChange={setSubjectOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span className="truncate max-w-[80px]">
                    {subjectData?.name || t('studentDashboard.importantDates.selectSubject')}
                  </span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[180px] p-0" align="start">
                <Command>
                  <CommandInput placeholder={t('studentDashboard.importantDates.searchSubject')} />
                  <CommandList>
                    <CommandEmpty>{t('studentDashboard.importantDates.noSubjects')}</CommandEmpty>
                    <CommandGroup>
                      {event.subject_id && (
                        <CommandItem
                          onSelect={() => handleSubjectChange(null)}
                          className="text-muted-foreground"
                        >
                          {t('studentDashboard.importantDates.clearSelection')}
                        </CommandItem>
                      )}
                      {subjects.map((subject) => (
                        <CommandItem
                          key={subject.id}
                          value={subject.name}
                          onSelect={() => handleSubjectChange(subject.id)}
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
                  size="sm" 
                  className="h-8 text-xs gap-1.5"
                  disabled={!event.subject_id}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span className="truncate max-w-[80px]">
                    {!event.subject_id 
                      ? t('studentDashboard.importantDates.selectSubjectFirst')
                      : themeData?.name || t('studentDashboard.importantDates.selectTheme')
                    }
                  </span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[180px] p-0" align="start">
                <Command>
                  <CommandInput placeholder={t('studentDashboard.importantDates.searchTheme')} />
                  <CommandList>
                    <CommandEmpty>{t('studentDashboard.importantDates.noThemes')}</CommandEmpty>
                    <CommandGroup>
                      {event.theme_id && (
                        <CommandItem
                          onSelect={() => handleThemeChange(null)}
                          className="text-muted-foreground"
                        >
                          {t('studentDashboard.importantDates.clearSelection')}
                        </CommandItem>
                      )}
                      {filteredThemes.map((theme) => (
                        <CommandItem
                          key={theme.id}
                          value={theme.name}
                          onSelect={() => handleThemeChange(theme.id)}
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
          <div className="space-y-1.5">
            <Label className="text-xs flex items-center gap-1.5">
              <Tag className="h-3 w-3" />
              {t('studentCalendar.category')}
            </Label>
            {isAddingCategory ? (
              <div className="p-2 rounded-md border border-border/60 space-y-2 bg-background/50">
                <Input
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder={t('studentCalendar.categoryNamePlaceholder')}
                  className="h-8 text-xs"
                />
                <div className="space-y-1">
                  <Label className="flex items-center gap-1 text-xs">
                    <Palette className="h-3 w-3" />
                    {t('studentCalendar.color')}
                  </Label>
                  <div className="flex flex-wrap gap-1">
                    {CUSTOM_CATEGORY_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        className={cn(
                          "w-5 h-5 rounded-full transition-all",
                          newCategoryColor === color 
                            ? "ring-2 ring-offset-1 ring-primary scale-110" 
                            : "hover:scale-110"
                        )}
                        style={{ backgroundColor: color }}
                        onClick={() => setNewCategoryColor(color)}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex gap-1.5 justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs"
                    onClick={() => {
                      setIsAddingCategory(false);
                      setNewCategoryName("");
                      setNewCategoryColor(CUSTOM_CATEGORY_COLORS[0]);
                    }}
                  >
                    {t('common.cancel')}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    className="h-7 text-xs"
                    onClick={handleAddCategory}
                    disabled={isCategoryCreating || !newCategoryName.trim()}
                  >
                    {t('studentCalendar.addCategory')}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <Select value={event.category_id || ""} onValueChange={handleCategoryChange}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder={t('studentCalendar.selectCategory')}>
                      {categoryData && (
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: categoryData.color }}
                          />
                          {categoryData.name}
                        </div>
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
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
                  </SelectContent>
                </Select>
                {onCreateCategory && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="w-full h-7 text-xs text-muted-foreground hover:text-foreground"
                    onClick={() => setIsAddingCategory(true)}
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    {t('studentCalendar.newCategory')}
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Description field */}
          <div className="space-y-1.5">
            <Label className="text-xs flex items-center gap-1.5">
              <FileText className="h-3 w-3" />
              {t('studentCalendar.description')}
            </Label>
            <Textarea
              value={localDescription}
              onChange={(e) => handleDescriptionChange(e.target.value)}
              placeholder={t('studentCalendar.descriptionPlaceholder')}
              className="min-h-[60px] text-xs resize-none"
            />
          </div>

          {/* Delete button */}
          {onDeleteEvent && (
            <div className="flex justify-end pt-1 border-t border-border/30">
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-destructive hover:text-destructive hover:bg-destructive/10 gap-1"
                onClick={() => onDeleteEvent(event.id)}
              >
                <Trash2 className="h-3 w-3" />
                {t('common.delete')}
              </Button>
            </div>
          )}
        </div>
      )}
    </li>
  );
};
