import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Check, ChevronsUpDown, Plus, BookMarked } from "lucide-react";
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
import { useStudentSubjects } from "@/hooks/student/useStudentSubjects";

interface SubjectSelectorProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function SubjectSelector({ value, onChange, className }: SubjectSelectorProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");

  // Use the shared hook for fetching subjects
  const { data: existingSubjects = [] } = useStudentSubjects();

  const filteredSubjects = useMemo(() => {
    if (!inputValue) return existingSubjects;
    return existingSubjects.filter(subject => 
      subject.toLowerCase().includes(inputValue.toLowerCase())
    );
  }, [existingSubjects, inputValue]);

  const showAddNew = inputValue && !existingSubjects.some(
    s => s.toLowerCase() === inputValue.toLowerCase()
  );

  const handleSelect = (selectedValue: string) => {
    onChange(selectedValue);
    setOpen(false);
    setInputValue("");
  };

  const handleAddNew = () => {
    onChange(inputValue);
    setOpen(false);
    setInputValue("");
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            "h-8 justify-between gap-1 rounded-sm border-border bg-background text-sm",
            !value && "text-muted-foreground",
            className
          )}
        >
          <BookMarked className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate max-w-[100px]">
            {value || t("student.subject.selectSubject")}
          </span>
          <ChevronsUpDown className="h-3 w-3 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[220px] p-0" align="start">
        <Command>
          <CommandInput 
            placeholder={t("student.subject.searchOrCreate")}
            value={inputValue}
            onValueChange={setInputValue}
          />
          <CommandList>
            <CommandEmpty>
              {t("student.subject.noSubjectsFound")}
            </CommandEmpty>
            {filteredSubjects.length > 0 && (
              <CommandGroup heading={t("student.subject.yourSubjects")}>
                {filteredSubjects.map((subject) => (
                  <CommandItem
                    key={subject}
                    value={subject}
                    onSelect={() => handleSelect(subject)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === subject ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {subject}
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
                    {t("student.subject.addNew", { name: inputValue })}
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
