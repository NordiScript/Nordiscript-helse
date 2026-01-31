import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Search,
  Loader2,
  Mail,
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  AlertCircle,
} from "lucide-react";
import { format, Locale } from "date-fns";
import { nb } from "date-fns/locale/nb";
import { sv } from "date-fns/locale/sv";
import { da } from "date-fns/locale/da";
import { enUS } from "date-fns/locale/en-US";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";

interface EmailLogsTabProps {
  organizationId: string;
}

type EmailLog = {
  id: string;
  direction: string;
  email_type: string;
  from_email: string;
  from_name: string | null;
  to_email: string;
  to_name: string | null;
  subject: string | null;
  body_preview: string | null;
  status: string;
  error_message: string | null;
  created_at: string;
  metadata: Record<string, unknown> | null;
  ticket_id: string | null;
  profile_id: string | null;
};

export function EmailLogsTab({ organizationId }: EmailLogsTabProps) {
  const { t, i18n } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const [directionFilter, setDirectionFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [selectedEmail, setSelectedEmail] = useState<EmailLog | null>(null);

  // Get date-fns locale based on current language
  const getDateLocale = (): Locale => {
    switch (i18n.language) {
      case 'no':
        return nb;
      case 'sv':
        return sv;
      case 'da':
        return da;
      default:
        return enUS;
    }
  };

  const [dateLocale, setDateLocale] = useState<Locale>(getDateLocale());

  // Update locale when language changes
  useEffect(() => {
    setDateLocale(getDateLocale());
  }, [i18n.language]);

  const { data: emailLogs, isLoading } = useQuery({
    queryKey: ["organization-email-logs", organizationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("email_logs")
        .select("*")
        .eq("organization_id", organizationId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as EmailLog[];
    },
    enabled: !!organizationId,
  });

  // Filter logs
  const filteredLogs = emailLogs?.filter((log) => {
    const matchesSearch =
      !searchQuery ||
      log.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.from_email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.to_email.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDirection =
      directionFilter === "all" || log.direction === directionFilter;
    const matchesStatus =
      statusFilter === "all" || log.status === statusFilter;
    const matchesType =
      typeFilter === "all" || log.email_type === typeFilter;

    return matchesSearch && matchesDirection && matchesStatus && matchesType;
  });

  // Stats
  const stats = {
    total: emailLogs?.length || 0,
    outgoing: emailLogs?.filter((l) => l.direction === "outgoing").length || 0,
    incoming: emailLogs?.filter((l) => l.direction === "incoming").length || 0,
    failed: emailLogs?.filter((l) => l.status === "failed" || l.status === "bounced").length || 0,
  };

  // Get translated email type
  const getEmailTypeLabel = (type: string) => {
    const typeKey = `emailLogs.emailTypes.${type}` as const;
    const translated = t(typeKey);
    return translated !== typeKey ? translated : type;
  };

  // Get translated status
  const getStatusLabel = (status: string) => {
    const statusKey = `emailLogs.statuses.${status}` as const;
    const translated = t(statusKey);
    return translated !== statusKey ? translated : status;
  };

  // Get status badge variant
  const getStatusVariant = (status: string): "default" | "destructive" | "secondary" | "outline" => {
    switch (status) {
      case 'pending':
        return 'secondary';
      case 'sent':
      case 'delivered':
      case 'received':
        return 'default';
      case 'failed':
      case 'bounced':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl bg-card border border-border/50 shadow-soft p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Mail className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.total}</p>
              <p className="text-sm text-muted-foreground">{t('emailLogs.total')}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-card border border-border/50 shadow-soft p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <ArrowUpRight className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.outgoing}</p>
              <p className="text-sm text-muted-foreground">{t('emailLogs.outgoing')}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-card border border-border/50 shadow-soft p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
              <ArrowDownLeft className="h-5 w-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.incoming}</p>
              <p className="text-sm text-muted-foreground">{t('emailLogs.incoming')}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-card border border-border/50 shadow-soft p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
              <AlertCircle className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stats.failed}</p>
              <p className="text-sm text-muted-foreground">{t('emailLogs.failed')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl bg-card border border-border/50 shadow-soft p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t('emailLogs.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={directionFilter} onValueChange={setDirectionFilter}>
            <SelectTrigger className="w-full md:w-40">
              <SelectValue placeholder={t('emailLogs.direction')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('emailLogs.allDirections')}</SelectItem>
              <SelectItem value="outgoing">{t('emailLogs.outgoing')}</SelectItem>
              <SelectItem value="incoming">{t('emailLogs.incoming')}</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-40">
              <SelectValue placeholder={t('emailLogs.status')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('emailLogs.allStatuses')}</SelectItem>
              <SelectItem value="pending">{t('emailLogs.statuses.pending')}</SelectItem>
              <SelectItem value="sent">{t('emailLogs.statuses.sent')}</SelectItem>
              <SelectItem value="delivered">{t('emailLogs.statuses.delivered')}</SelectItem>
              <SelectItem value="failed">{t('emailLogs.statuses.failed')}</SelectItem>
              <SelectItem value="received">{t('emailLogs.statuses.received')}</SelectItem>
              <SelectItem value="bounced">{t('emailLogs.statuses.bounced')}</SelectItem>
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full md:w-40">
              <SelectValue placeholder={t('emailLogs.type')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('emailLogs.allTypes')}</SelectItem>
              <SelectItem value="invitation">{t('emailLogs.emailTypes.invitation')}</SelectItem>
              <SelectItem value="ticket_reply">{t('emailLogs.emailTypes.ticket_reply')}</SelectItem>
              <SelectItem value="ticket_auto_reply">{t('emailLogs.emailTypes.ticket_auto_reply')}</SelectItem>
              <SelectItem value="new_ticket">{t('emailLogs.emailTypes.new_ticket')}</SelectItem>
              <SelectItem value="language_package_confirmation">{t('emailLogs.emailTypes.language_package_confirmation')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Email list */}
      <div className="rounded-xl bg-card border border-border/50 shadow-soft overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : filteredLogs && filteredLogs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left p-4 font-semibold text-foreground">{t('emailLogs.tableHeaders.direction')}</th>
                  <th className="text-left p-4 font-semibold text-foreground">{t('emailLogs.tableHeaders.type')}</th>
                  <th className="text-left p-4 font-semibold text-foreground hidden md:table-cell">{t('emailLogs.tableHeaders.fromTo')}</th>
                  <th className="text-left p-4 font-semibold text-foreground">{t('emailLogs.tableHeaders.subject')}</th>
                  <th className="text-left p-4 font-semibold text-foreground">{t('emailLogs.tableHeaders.status')}</th>
                  <th className="text-left p-4 font-semibold text-foreground hidden lg:table-cell">{t('emailLogs.tableHeaders.timestamp')}</th>
                  <th className="text-right p-4 font-semibold text-foreground">{t('emailLogs.tableHeaders.action')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        {log.direction === "outgoing" ? (
                          <ArrowUpRight className="h-4 w-4 text-blue-500" />
                        ) : (
                          <ArrowDownLeft className="h-4 w-4 text-green-500" />
                        )}
                        <span className="text-sm text-muted-foreground">
                          {log.direction === "outgoing" ? t('emailLogs.out') : t('emailLogs.in')}
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge variant="outline" className="font-normal">
                        {getEmailTypeLabel(log.email_type)}
                      </Badge>
                    </td>
                    <td className="p-4 hidden md:table-cell">
                      <div className="text-sm">
                        {log.direction === "outgoing" ? (
                          <span className="text-muted-foreground">
                            {t('emailLogs.toLabel')} <span className="text-foreground">{log.to_email}</span>
                          </span>
                        ) : (
                          <span className="text-muted-foreground">
                            {t('emailLogs.fromLabel')} <span className="text-foreground">{log.from_email}</span>
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="font-medium text-foreground truncate max-w-xs">
                        {log.subject || t('emailLogs.noSubject')}
                      </p>
                    </td>
                    <td className="p-4">
                      <Badge variant={getStatusVariant(log.status)}>
                        {getStatusLabel(log.status)}
                      </Badge>
                    </td>
                    <td className="p-4 hidden lg:table-cell">
                      <span className="text-sm text-muted-foreground">
                        {format(new Date(log.created_at), "d. MMM yyyy HH:mm", { locale: dateLocale })}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedEmail(log)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <Mail className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
            <p className="text-muted-foreground">{t('emailLogs.noEmailsFound')}</p>
            <p className="text-sm text-muted-foreground mt-1">
              {searchQuery || directionFilter !== "all" || statusFilter !== "all" || typeFilter !== "all"
                ? t('emailLogs.changeFilters')
                : t('emailLogs.emailsWillAppear')}
            </p>
          </div>
        )}
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!selectedEmail} onOpenChange={() => setSelectedEmail(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedEmail?.direction === "outgoing" ? (
                <ArrowUpRight className="h-5 w-5 text-blue-500" />
              ) : (
                <ArrowDownLeft className="h-5 w-5 text-green-500" />
              )}
              {selectedEmail?.subject || t('emailLogs.noSubject')}
            </DialogTitle>
          </DialogHeader>
          {selectedEmail && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">{t('emailLogs.type')}</p>
                  <Badge variant="outline" className="mt-1">
                    {getEmailTypeLabel(selectedEmail.email_type)}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('emailLogs.status')}</p>
                  <Badge
                    variant={getStatusVariant(selectedEmail.status)}
                    className="mt-1"
                  >
                    {getStatusLabel(selectedEmail.status)}
                  </Badge>
                </div>
              </div>
              <div className="space-y-2">
                <div>
                  <p className="text-sm text-muted-foreground">{t('emailLogs.from')}</p>
                  <p className="font-medium text-foreground">
                    {selectedEmail.from_name ? `${selectedEmail.from_name} <${selectedEmail.from_email}>` : selectedEmail.from_email}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('emailLogs.to')}</p>
                  <p className="font-medium text-foreground">
                    {selectedEmail.to_name ? `${selectedEmail.to_name} <${selectedEmail.to_email}>` : selectedEmail.to_email}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t('emailLogs.timestamp')}</p>
                <p className="font-medium text-foreground">
                  {format(new Date(selectedEmail.created_at), "d. MMMM yyyy HH:mm:ss", { locale: dateLocale })}
                </p>
              </div>
              {selectedEmail.body_preview && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">{t('emailLogs.contentPreview')}</p>
                  <div className="rounded-lg bg-muted/30 border border-border/30 p-4">
                    <p className="text-foreground whitespace-pre-wrap">{selectedEmail.body_preview}</p>
                  </div>
                </div>
              )}
              {selectedEmail.error_message && (
                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                  <p className="text-sm font-medium text-destructive mb-1">{t('emailLogs.errorMessage')}</p>
                  <p className="text-sm text-destructive/90">{selectedEmail.error_message}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}