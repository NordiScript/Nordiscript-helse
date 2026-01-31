import { cn } from "@/lib/utils";
import { usePersona } from "@/contexts/PersonaContext";

interface StudentHeaderContentProps {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Header content component that automatically applies the correct text colors
 * based on the current persona. For student persona, uses sidebar-foreground
 * tokens for dark header background visibility.
 */
export function StudentHeaderContent({ 
  title, 
  subtitle, 
  children,
  className 
}: StudentHeaderContentProps) {
  const { persona } = usePersona();
  const isStudent = persona === 'student';

  return (
    <div className={cn("flex items-center gap-3", className)}>
      {children}
      <div>
        <h1 className={cn(
          "text-lg font-semibold leading-tight",
          isStudent ? "text-sidebar-foreground" : "text-foreground"
        )}>
          {title}
        </h1>
        {subtitle && (
          <p className={cn(
            "text-sm",
            isStudent ? "text-sidebar-foreground/70" : "text-muted-foreground"
          )}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
