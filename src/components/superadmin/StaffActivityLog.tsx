import { useQuery } from "@tanstack/react-query";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  FileEdit, 
  Plus, 
  Trash2, 
  Eye,
  Activity,
  Database
} from "lucide-react";
import { format, formatDistanceToNow, Locale } from "date-fns";
import { nb, enGB, sv } from "date-fns/locale";
import { useTranslation } from "react-i18next";

const dateLocales: Record<string, Locale> = { no: nb, en: enGB, sv: sv };

interface StaffActivityLogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  userName: string;
}

interface AuditLog {
  id: string;
  action: string;
  table_name: string | null;
  created_at: string;
  changes: Record<string, unknown> | null;
}

const StaffActivityLog = ({ open, onOpenChange, userId, userName }: StaffActivityLogProps) => {
  const { t } = useSuperadminT();
  const { i18n } = useTranslation();
  const dateLocale = dateLocales[i18n.language] || nb;

  const actionConfig: Record<string, { label: string; icon: React.ElementType; color: string }> = {
    INSERT: { label: t("activity.action_created"), icon: Plus, color: "bg-green-500" },
    UPDATE: { label: t("activity.action_updated"), icon: FileEdit, color: "bg-blue-500" },
    DELETE: { label: t("activity.action_deleted"), icon: Trash2, color: "bg-red-500" },
    SELECT: { label: t("activity.action_read"), icon: Eye, color: "bg-gray-500" },
  };

  const tableLabels: Record<string, string> = {
    student_sessions: t("activity.table_student_session"),
    organizations: t("activity.table_organization"),
    profiles: t("activity.table_profile"),
    support_tickets: t("activity.table_support_ticket"),
    ticket_messages: t("activity.table_ticket_message"),
    invoices: t("activity.table_invoice"),
    invoice_lines: t("activity.table_invoice_line"),
    user_roles: t("activity.table_user_role"),
    pricing_plans: t("activity.table_pricing_plan"),
    enterprise_pricing: t("activity.table_enterprise_pricing"),
    interactions: t("activity.table_interaction"),
    organization_documents: t("activity.table_document"),
    audit_logs: t("activity.table_audit_log"),
  };

  const { data: activityLogs, isLoading } = useQuery({
    queryKey: ["staff-activity", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("audit_logs")
        .select("id, action, table_name, created_at, changes")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      return data as AuditLog[];
    },
    enabled: open && !!userId,
  });

  const getActionConfig = (action: string) => {
    return actionConfig[action] || { label: action, icon: Activity, color: "bg-gray-400" };
  };

  const getTableLabel = (tableName: string | null) => {
    if (!tableName) return t("activity.unknown");
    return tableLabels[tableName] || tableName;
  };

  const formatChanges = (changes: Record<string, unknown> | null) => {
    if (!changes) return null;
    
    const entries = Object.entries(changes);
    if (entries.length === 0) return null;

    return entries.slice(0, 3).map(([key, value]) => (
      <span key={key} className="text-xs text-muted-foreground">
        {key}: {typeof value === 'object' ? JSON.stringify(value).substring(0, 30) : String(value).substring(0, 30)}
        {String(value).length > 30 && "..."}
      </span>
    ));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            {t("activity.title")}
          </DialogTitle>
          <DialogDescription>
            {t("activity.description", { name: userName })}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-[500px] pr-4">
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : activityLogs && activityLogs.length > 0 ? (
            <div className="space-y-3">
              {activityLogs.map((log) => {
                const config = getActionConfig(log.action);
                const ActionIcon = config.icon;
                
                return (
                  <div
                    key={log.id}
                    className="flex items-start gap-3 p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <div className={`p-2 rounded-lg ${config.color} text-white shrink-0`}>
                      <ActionIcon className="h-4 w-4" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="secondary" className="text-xs">
                          {config.label}
                        </Badge>
                        <div className="flex items-center gap-1 text-sm">
                          <Database className="h-3 w-3 text-muted-foreground" />
                          <span className="font-medium">{getTableLabel(log.table_name)}</span>
                        </div>
                      </div>
                      
                      {log.changes && (
                        <div className="mt-1 flex flex-col gap-0.5">
                          {formatChanges(log.changes)}
                        </div>
                      )}
                      
                      <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{format(new Date(log.created_at), "d. MMM yyyy HH:mm", { locale: dateLocale })}</span>
                        <span>•</span>
                        <span>{formatDistanceToNow(new Date(log.created_at), { addSuffix: true, locale: dateLocale })}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>{t("activity.no_activity")}</p>
              <p className="text-sm">{t("activity.no_activity_desc")}</p>
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default StaffActivityLog;
