import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Check, ChevronsUpDown, Plus, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useStudentThemesManagement, StudentTheme } from "@/hooks/student/useStudentThemesManagement";

interface ThemeSelectorProps {
  subjectId?: string;
  value: string | null;
  onChange: (themeId: string | null, themeName?: string) => void;
  className?: string;
  disabled?: boolean;
}

export function ThemeSelector({ subjectId, value, onChange, className, disabled }: ThemeSelectorProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");

  const { themes, createTheme } = useStudentThemesManagement(subjectId);

  const filteredThemes = useMemo(() => {
    if (!inputValue) return themes;
    return themes.filter(theme => 
      theme.name.toLowerCase().includes(inputValue.toLowerCase())
    );
  }, [themes, inputValue]);

  const selectedTheme = useMemo(() => {
    return themes.find(t => t.id === value);
  }, [themes, value]);

  const showAddNew = inputValue && !themes.some(
    t => t.name.toLowerCase() === inputValue.toLowerCase()
  );

  const handleSelect = (theme: StudentTheme) => {
    onChange(theme.id, theme.name);
    setOpen(false);
    setInputValue("");
  };

  const handleClear = () => {
    onChange(null, undefined);
    setOpen(false);
    setInputValue("");
  };

  const handleAddNew = async () => {
    if (!inputValue.trim()) return;
    try {
      const result = await createTheme.mutateAsync({ name: inputValue.trim() });
      onChange(result.id, result.name);
      setOpen(false);
      setInputValue("");
    } catch {
      // Error handled by mutation
    }
  };

  if (!subjectId) {
    return (
      <Button
        variant="outline"
        size="sm"
        disabled
        className={cn(
          "h-8 justify-between gap-1 rounded-sm border-border bg-background text-sm text-muted-foreground",
          className
        )}
      >
        <Layers className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate max-w-[80px]">{t("student.theme.selectSubjectFirst")}</span>
        <ChevronsUpDown className="h-3 w-3 shrink-0 opacity-50" />
      </Button>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn(
            "h-8 justify-between gap-1 rounded-sm border-border bg-background text-sm",
            !value && "text-muted-foreground",
            className
          )}
        >
          <Layers className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate max-w-[80px]">
            {selectedTheme?.name || t("student.theme.selectTheme")}
          </span>
          <ChevronsUpDown className="h-3 w-3 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[220px] p-0" align="start">
        <Command>
          <CommandInput 
            placeholder={t("student.theme.searchOrCreate")}
            value={inputValue}
            onValueChange={setInputValue}
          />
          <CommandList>
            <CommandEmpty>
              {t("student.theme.noThemesFound")}
            </CommandEmpty>
            {value && (
              <CommandGroup>
                <CommandItem onSelect={handleClear} className="text-muted-foreground">
                  {t("student.theme.clearSelection")}
                </CommandItem>
              </CommandGroup>
            )}
            {filteredThemes.length > 0 && (
              <CommandGroup heading={t("student.theme.yourThemes")}>
                {filteredThemes.map((theme) => (
                  <CommandItem
                    key={theme.id}
                    value={theme.name}
                    onSelect={() => handleSelect(theme)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === theme.id ? "opacity-100" : "opacity-0"
                      )}
                    />
                    <div
                      className="w-3 h-3 rounded-full mr-2"
                      style={{ backgroundColor: theme.color || "#6366f1" }}
                    />
                    {theme.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {showAddNew && (
              <>
                <CommandSeparator />
                <CommandGroup>
                  <div
                    onClick={handleAddNew}
                    className="relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    {t("student.theme.addNew", { name: inputValue })}
                  </div>
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
