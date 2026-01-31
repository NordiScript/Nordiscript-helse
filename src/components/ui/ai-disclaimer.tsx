import { AlertTriangle } from "lucide-react";
import { useTranslation } from "react-i18next";

interface AIDisclaimerProps {
  variant?: 
    | "summary" 
    | "meeting" 
    | "journal" 
    | "referral" 
    | "field" 
    | "student"
    // Field-specific variants
    | "field_report"
    | "field_findings"
    | "field_recommendations"
    | "field_actionItems"
    // Business/meeting-specific variants
    | "meeting_summary"
    | "meeting_decisions"
    | "meeting_actionItems";
}

export function AIDisclaimer({ variant = "summary" }: AIDisclaimerProps) {
  const { t } = useTranslation();
  
  const text = t(`aiDisclaimer.${variant}`);

  return (
    <div className="flex items-center gap-2 pt-3 mt-3 border-t border-border/50 text-xs text-muted-foreground">
      <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0 text-warning" />
      <p>{text}</p>
    </div>
  );
}
