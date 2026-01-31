import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface SessionTitleInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function SessionTitleInput({
  value,
  onChange,
  placeholder,
  className,
}: SessionTitleInputProps) {
  return (
    <Input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={cn(
        "h-8 w-48 md:w-64 bg-background border-border text-sm rounded-sm",
        className
      )}
    />
  );
}
