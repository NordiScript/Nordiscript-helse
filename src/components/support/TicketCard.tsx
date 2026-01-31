import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Clock, AlertCircle, HelpCircle, CheckCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { nb, enUS } from "date-fns/locale";

export interface SupportTicket {
  id: string;
  ticket_number: string;
  subject: string;
  status: string;
  priority: string;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
  rating: number | null;
  rating_comment: string | null;
  rated_at: string | null;
}

const statusIcons: Record<string, React.ElementType> = {
  open: AlertCircle,
  in_progress: Clock,
  waiting_for_customer: HelpCircle,
  resolved: CheckCircle,
  closed: CheckCircle,
};

const statusStyles: Record<string, { bg: string; text: string }> = {
  open: { bg: "bg-sky-100 dark:bg-sky-950", text: "text-sky-700 dark:text-sky-300" },
  in_progress: { bg: "bg-amber-100 dark:bg-amber-950", text: "text-amber-700 dark:text-amber-300" },
  waiting_for_customer: { bg: "bg-orange-100 dark:bg-orange-950", text: "text-orange-700 dark:text-orange-300" },
  resolved: { bg: "bg-emerald-100 dark:bg-emerald-950", text: "text-emerald-700 dark:text-emerald-300" },
  closed: { bg: "bg-slate-100 dark:bg-slate-800", text: "text-slate-600 dark:text-slate-400" },
};

const priorityStyles: Record<string, { bg: string; text: string; dot: string }> = {
  low: { bg: "bg-slate-100 dark:bg-slate-800", text: "text-slate-600 dark:text-slate-400", dot: "bg-slate-400" },
  normal: { bg: "bg-blue-100 dark:bg-blue-950", text: "text-blue-700 dark:text-blue-300", dot: "bg-blue-500" },
  high: { bg: "bg-orange-100 dark:bg-orange-950", text: "text-orange-700 dark:text-orange-300", dot: "bg-orange-500" },
  urgent: { bg: "bg-red-100 dark:bg-red-950", text: "text-red-700 dark:text-red-300", dot: "bg-red-500" },
};

export const useStatusConfig = () => {
  const { t } = useTranslation();
  
  return (status: string) => {
    const icon = statusIcons[status] || HelpCircle;
    const styles = statusStyles[status] || { bg: "bg-slate-100 dark:bg-slate-800", text: "text-slate-600 dark:text-slate-400" };
    const label = t(`support.statuses.${status}`, status);
    return { label, icon, ...styles };
  };
};

export const usePriorityConfig = () => {
  const { t } = useTranslation();
  
  return (priority: string) => {
    const styles = priorityStyles[priority] || { bg: "bg-slate-100 dark:bg-slate-800", text: "text-slate-600 dark:text-slate-400", dot: "bg-slate-400" };
    const label = t(`support.priorities.${priority}`, priority);
    return { label, ...styles };
  };
};

// Legacy exports for components that still use the old pattern
export const getStatusConfig = (status: string) => {
  const icon = statusIcons[status] || HelpCircle;
  const styles = statusStyles[status] || { bg: "bg-slate-100 dark:bg-slate-800", text: "text-slate-600 dark:text-slate-400" };
  return { label: status, icon, ...styles };
};

export const getPriorityConfig = (priority: string) => {
  const styles = priorityStyles[priority] || { bg: "bg-slate-100 dark:bg-slate-800", text: "text-slate-600 dark:text-slate-400", dot: "bg-slate-400" };
  return { label: priority, ...styles };
};

interface TicketCardProps {
  ticket: SupportTicket;
  onClick: () => void;
  variant?: "active" | "resolved";
}

export const TicketCard = ({ ticket, onClick, variant = "active" }: TicketCardProps) => {
  const { t, i18n } = useTranslation();
  const getStatusConfigFn = useStatusConfig();
  const getPriorityConfigFn = usePriorityConfig();
  
  const status = getStatusConfigFn(ticket.status);
  const priority = getPriorityConfigFn(ticket.priority);
  const StatusIcon = status.icon;
  const isResolved = variant === "resolved";
  
  const dateLocale = i18n.language === "en" ? enUS : nb;

  return (
    <div
      onClick={onClick}
      className={`flex items-start gap-4 p-4 rounded-xl border bg-card hover:bg-muted/50 cursor-pointer transition-colors ${
        isResolved ? "opacity-75 bg-card/50" : ""
      }`}
    >
      <div className={`p-2 rounded-lg ${status.bg} shrink-0`}>
        <StatusIcon className={`h-4 w-4 ${status.text}`} />
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-mono text-muted-foreground">
            {ticket.ticket_number}
          </span>
          {!isResolved && (
            <Badge className={`${priority.bg} ${priority.text} border-0 text-[10px]`}>
              <span className={`w-1.5 h-1.5 rounded-full ${priority.dot} mr-1`} />
              {priority.label}
            </Badge>
          )}
        </div>
        <p className="font-medium text-foreground truncate">{ticket.subject}</p>
        {isResolved ? (
          <span className="text-xs text-muted-foreground">
            {t("support.resolved")} {ticket.resolved_at 
              ? formatDistanceToNow(new Date(ticket.resolved_at), { addSuffix: true, locale: dateLocale })
              : formatDistanceToNow(new Date(ticket.updated_at), { addSuffix: true, locale: dateLocale })
            }
          </span>
        ) : (
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="secondary" className={`text-xs ${status.bg} ${status.text} border-0`}>
              {status.label}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {t("support.created")} {formatDistanceToNow(new Date(ticket.created_at), { addSuffix: true, locale: dateLocale })}
            </span>
          </div>
        )}
      </div>
      
      <ExternalLink className="h-4 w-4 text-muted-foreground shrink-0" />
    </div>
  );
};
