import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/errorHandler";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { nb, enUS, sv } from "date-fns/locale";
import {
  Mail,
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Building2,
  User,
  Ticket,
  RefreshCw,
  Eye,
  Reply,
  Send,
  Loader2,
} from "lucide-react";
import { ComposeEmailDialog } from "@/components/superadmin/ComposeEmailDialog";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSuperadminT } from "@/hooks/useSuperadminT";

type EmailDirection = "incoming" | "outgoing";
type EmailStatus = "pending" | "sent" | "delivered" | "failed" | "received" | "bounced";

interface EmailLog {
  id: string;
  direction: EmailDirection;
  email_type: string;
  from_email: string;
  from_name: string | null;
  to_email: string;
  to_name: string | null;
  subject: string | null;
  body_preview: string | null;
  status: EmailStatus;
  error_message: string | null;
  ticket_id: string | null;
  organization_id: string | null;
  profile_id: string | null;
  metadata: Record<string, unknown> | null;
  webhook_response: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
  organization?: { name: string } | null;
  profile?: { full_name: string } | null;
  ticket?: { ticket_number: string } | null;
}

export default function SuperAdminEmailLogs() {
  const { t, i18n } = useSuperadminT();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [directionFilter, setDirectionFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [selectedEmail, setSelectedEmail] = useState<EmailLog | null>(null);
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyMessage, setReplyMessage] = useState("");

  const dateLocale = i18n.language === "en" ? enUS : i18n.language === "sv" ? sv : nb;

  const statusConfig: Record<EmailStatus, { labelKey: string; bg: string; text: string; icon: React.ElementType }> = {
    pending: { labelKey: "emailLogs.status.pending", bg: "bg-amber-100 dark:bg-amber-950", text: "text-amber-700 dark:text-amber-300", icon: Clock },
    sent: { labelKey: "emailLogs.status.sent", bg: "bg-blue-100 dark:bg-blue-950", text: "text-blue-700 dark:text-blue-300", icon: CheckCircle },
    delivered: { labelKey: "emailLogs.status.delivered", bg: "bg-emerald-100 dark:bg-emerald-950", text: "text-emerald-700 dark:text-emerald-300", icon: CheckCircle },
    failed: { labelKey: "emailLogs.status.failed", bg: "bg-red-100 dark:bg-red-950", text: "text-red-700 dark:text-red-300", icon: XCircle },
    received: { labelKey: "emailLogs.status.received", bg: "bg-sky-100 dark:bg-sky-950", text: "text-sky-700 dark:text-sky-300", icon: ArrowDownLeft },
    bounced: { labelKey: "emailLogs.status.bounced", bg: "bg-orange-100 dark:bg-orange-950", text: "text-orange-700 dark:text-orange-300", icon: AlertCircle },
  };

  const getEmailTypeLabel = (type: string) => {
    const typeKey = `emailLogs.types.${type}` as const;
    const translated = t(typeKey);
    return translated !== typeKey ? translated : type;
  };

  const { data: emailLogs, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ["email-logs", directionFilter, statusFilter, typeFilter],
    queryFn: async () => {
      let query = supabase
        .from("email_logs")
        .select(`
          *,
          organization:organizations(name),
          profile:profiles(full_name),
          ticket:support_tickets(ticket_number)
        `)
        .order("created_at", { ascending: false })
        .limit(200);

      if (directionFilter !== "all") {
        query = query.eq("direction", directionFilter);
      }

      if (statusFilter !== "all") {
        query = query.eq("status", statusFilter);
      }

      if (typeFilter !== "all") {
        query = query.eq("email_type", typeFilter);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as EmailLog[];
    },
  });

  // Get unique email types for filter
  const emailTypes = [...new Set(emailLogs?.map(e => e.email_type) || [])];

  // Client-side search filtering
  const filteredLogs = emailLogs?.filter(log => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      log.from_email.toLowerCase().includes(query) ||
      log.to_email.toLowerCase().includes(query) ||
      log.subject?.toLowerCase().includes(query) ||
      log.from_name?.toLowerCase().includes(query) ||
      log.to_name?.toLowerCase().includes(query) ||
      log.ticket?.ticket_number?.toLowerCase().includes(query) ||
      log.organization?.name?.toLowerCase().includes(query)
    );
  });

  // Reply mutation
  const replyMutation = useMutation({
    mutationFn: async ({ toEmail, toName, subject, message }: { toEmail: string; toName?: string | null; subject: string; message: string }) => {
      const { data, error } = await supabase.functions.invoke("send-email", {
        body: { toEmail, toName, subject, message },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success(t("emailLogs.toast.replySent"));
      setReplyMessage("");
      setShowReplyForm(false);
      queryClient.invalidateQueries({ queryKey: ["email-logs"] });
    },
    onError: (error: Error) => {
      console.error("Error sending reply:", error);
      toast.error(t(getErrorMessage(error, "email")));
    },
  });

  const handleSendReply = () => {
    if (!selectedEmail || !replyMessage.trim()) return;
    
    const replySubject = selectedEmail.subject?.startsWith("Re:") 
      ? selectedEmail.subject 
      : `Re: ${selectedEmail.subject || t("emailLogs.dialog.noSubject")}`;
    
    replyMutation.mutate({
      toEmail: selectedEmail.from_email,
      toName: selectedEmail.from_name,
      subject: replySubject,
      message: replyMessage,
    });
  };

  const handleCloseDialog = () => {
    setSelectedEmail(null);
    setShowReplyForm(false);
    setReplyMessage("");
  };

  // Stats
  const stats = {
    total: emailLogs?.length || 0,
    incoming: emailLogs?.filter(e => e.direction === "incoming").length || 0,
    outgoing: emailLogs?.filter(e => e.direction === "outgoing").length || 0,
    failed: emailLogs?.filter(e => e.status === "failed").length || 0,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Mail className="h-6 w-6 text-primary" />
            {t("emailLogs.title")}
          </h1>
          <p className="text-muted-foreground mt-1">
            {t("emailLogs.subtitle")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ComposeEmailDialog onEmailSent={() => refetch()} />
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => refetch()}
            disabled={isRefetching}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isRefetching ? 'animate-spin' : ''}`} />
            {t("emailLogs.refresh")}
          </Button>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-lg border p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
              <Mail className="h-5 w-5 text-slate-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-sm text-muted-foreground">{t("emailLogs.stats.total")}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-lg border p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-sky-100 dark:bg-sky-900">
              <ArrowDownLeft className="h-5 w-5 text-sky-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.incoming}</p>
              <p className="text-sm text-muted-foreground">{t("emailLogs.stats.incoming")}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-lg border p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900">
              <ArrowUpRight className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.outgoing}</p>
              <p className="text-sm text-muted-foreground">{t("emailLogs.stats.outgoing")}</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-lg border p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900">
              <XCircle className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.failed}</p>
              <p className="text-sm text-muted-foreground">{t("emailLogs.stats.failed")}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center bg-white dark:bg-slate-900 rounded-lg border p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("emailLogs.filters.search")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select value={directionFilter} onValueChange={setDirectionFilter}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder={t("emailLogs.filters.direction")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("emailLogs.filters.allDirections")}</SelectItem>
            <SelectItem value="incoming">{t("emailLogs.filters.incoming")}</SelectItem>
            <SelectItem value="outgoing">{t("emailLogs.filters.outgoing")}</SelectItem>
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder={t("emailLogs.filters.status")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("emailLogs.filters.allStatuses")}</SelectItem>
            <SelectItem value="pending">{t("emailLogs.filters.pending")}</SelectItem>
            <SelectItem value="sent">{t("emailLogs.filters.sent")}</SelectItem>
            <SelectItem value="delivered">{t("emailLogs.filters.delivered")}</SelectItem>
            <SelectItem value="received">{t("emailLogs.filters.received")}</SelectItem>
            <SelectItem value="failed">{t("emailLogs.filters.failed")}</SelectItem>
            <SelectItem value="bounced">{t("emailLogs.filters.bounced")}</SelectItem>
          </SelectContent>
        </Select>

        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder={t("emailLogs.filters.type")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("emailLogs.filters.allTypes")}</SelectItem>
            {emailTypes.map(type => (
              <SelectItem key={type} value={type}>
                {getEmailTypeLabel(type)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-lg border">
        {isLoading ? (
          <div className="p-6 space-y-4">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">{t("emailLogs.table.direction")}</TableHead>
                <TableHead>{t("emailLogs.table.type")}</TableHead>
                <TableHead>{t("emailLogs.table.from")}</TableHead>
                <TableHead>{t("emailLogs.table.to")}</TableHead>
                <TableHead>{t("emailLogs.table.subject")}</TableHead>
                <TableHead>{t("emailLogs.table.status")}</TableHead>
                <TableHead>{t("emailLogs.table.organization")}</TableHead>
                <TableHead>{t("emailLogs.table.timestamp")}</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12 text-muted-foreground">
                    {t("emailLogs.table.noEmails")}
                  </TableCell>
                </TableRow>
              ) : (
                filteredLogs?.map((log) => {
                  const statusInfo = statusConfig[log.status];
                  const StatusIcon = statusInfo.icon;

                  return (
                    <TableRow key={log.id} className="hover:bg-muted/50">
                      <TableCell>
                        {log.direction === "incoming" ? (
                          <div className="p-1.5 rounded bg-sky-100 dark:bg-sky-900 w-fit">
                            <ArrowDownLeft className="h-4 w-4 text-sky-600" />
                          </div>
                        ) : (
                          <div className="p-1.5 rounded bg-emerald-100 dark:bg-emerald-900 w-fit">
                            <ArrowUpRight className="h-4 w-4 text-emerald-600" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm font-medium">
                          {getEmailTypeLabel(log.email_type)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[150px]">
                          <p className="text-sm font-medium truncate">
                            {log.from_name || log.from_email}
                          </p>
                          {log.from_name && (
                            <p className="text-xs text-muted-foreground truncate">
                              {log.from_email}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[150px]">
                          <p className="text-sm font-medium truncate">
                            {log.to_name || log.to_email}
                          </p>
                          {log.to_name && (
                            <p className="text-xs text-muted-foreground truncate">
                              {log.to_email}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[200px]">
                          <p className="text-sm truncate">{log.subject || "-"}</p>
                          {log.ticket && (
                            <div className="flex items-center gap-1 mt-1">
                              <Ticket className="h-3 w-3 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">
                                {log.ticket.ticket_number}
                              </span>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={`${statusInfo.bg} ${statusInfo.text} border-0 gap-1`}>
                          <StatusIcon className="h-3 w-3" />
                          {t(statusInfo.labelKey)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {log.organization ? (
                          <div className="flex items-center gap-1.5">
                            <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                            <span className="text-sm truncate max-w-[120px]">
                              {log.organization.name}
                            </span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-muted-foreground">
                          {format(new Date(log.created_at), "dd. MMM HH:mm", { locale: dateLocale })}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setSelectedEmail(log)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Email Detail Dialog */}
      <Dialog open={!!selectedEmail} onOpenChange={handleCloseDialog}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedEmail?.direction === "incoming" ? (
                <ArrowDownLeft className="h-5 w-5 text-sky-600" />
              ) : (
                <ArrowUpRight className="h-5 w-5 text-emerald-600" />
              )}
              {t("emailLogs.dialog.title")}
            </DialogTitle>
          </DialogHeader>

          {selectedEmail && (
            <div className="flex flex-col flex-1 overflow-hidden">
              <ScrollArea className="flex-1 -mx-6 px-6">
                <div className="space-y-4 pb-4">
                  {/* Status and type */}
                  <div className="flex items-center gap-2">
                    <Badge className={`${statusConfig[selectedEmail.status].bg} ${statusConfig[selectedEmail.status].text} border-0`}>
                      {t(statusConfig[selectedEmail.status].labelKey)}
                    </Badge>
                    <Badge variant="outline">
                      {getEmailTypeLabel(selectedEmail.email_type)}
                    </Badge>
                    <span className="text-sm text-muted-foreground ml-auto">
                      {format(new Date(selectedEmail.created_at), "PPpp", { locale: dateLocale })}
                    </span>
                  </div>

                  {/* From/To */}
                  <div className="grid grid-cols-2 gap-4 bg-muted/50 rounded-lg p-4">
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-medium mb-1">{t("emailLogs.dialog.from")}</p>
                      <p className="font-medium">{selectedEmail.from_name || selectedEmail.from_email}</p>
                      {selectedEmail.from_name && (
                        <p className="text-sm text-muted-foreground">{selectedEmail.from_email}</p>
                      )}
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-medium mb-1">{t("emailLogs.dialog.to")}</p>
                      <p className="font-medium">{selectedEmail.to_name || selectedEmail.to_email}</p>
                      {selectedEmail.to_name && (
                        <p className="text-sm text-muted-foreground">{selectedEmail.to_email}</p>
                      )}
                    </div>
                  </div>

                  {/* Subject */}
                  <div>
                    <p className="text-xs text-muted-foreground uppercase font-medium mb-1">{t("emailLogs.dialog.subject")}</p>
                    <p className="font-medium">{selectedEmail.subject || t("emailLogs.dialog.noSubject")}</p>
                  </div>

                  {/* Linked entities */}
                  {(selectedEmail.organization || selectedEmail.ticket || selectedEmail.profile) && (
                    <div className="flex flex-wrap gap-3">
                      {selectedEmail.organization && (
                        <div className="flex items-center gap-1.5 bg-muted/50 rounded px-2 py-1">
                          <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="text-sm">{selectedEmail.organization.name}</span>
                        </div>
                      )}
                      {selectedEmail.ticket && (
                        <div className="flex items-center gap-1.5 bg-muted/50 rounded px-2 py-1">
                          <Ticket className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="text-sm">{selectedEmail.ticket.ticket_number}</span>
                        </div>
                      )}
                      {selectedEmail.profile && (
                        <div className="flex items-center gap-1.5 bg-muted/50 rounded px-2 py-1">
                          <User className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="text-sm">{selectedEmail.profile.full_name}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Body preview */}
                  {selectedEmail.body_preview && (
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-medium mb-1">{t("emailLogs.dialog.content")}</p>
                      <div className="bg-muted/50 rounded-lg p-4 text-sm whitespace-pre-wrap">
                        {selectedEmail.body_preview}
                      </div>
                    </div>
                  )}

                  {/* Error message */}
                  {selectedEmail.error_message && (
                    <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg p-4">
                      <p className="text-xs text-red-600 dark:text-red-400 uppercase font-medium mb-1">{t("emailLogs.dialog.errorMessage")}</p>
                      <p className="text-sm text-red-800 dark:text-red-200">{selectedEmail.error_message}</p>
                    </div>
                  )}

                  {/* Metadata */}
                  {selectedEmail.metadata && Object.keys(selectedEmail.metadata).length > 0 && (
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-medium mb-1">{t("emailLogs.dialog.metadata")}</p>
                      <pre className="bg-muted/50 rounded-lg p-4 text-xs overflow-x-auto">
                        {JSON.stringify(selectedEmail.metadata, null, 2)}
                      </pre>
                    </div>
                  )}

                  {/* Webhook response */}
                  {selectedEmail.webhook_response && (
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-medium mb-1">{t("emailLogs.dialog.webhookResponse")}</p>
                      <pre className="bg-muted/50 rounded-lg p-4 text-xs overflow-x-auto">
                        {JSON.stringify(selectedEmail.webhook_response, null, 2)}
                      </pre>
                    </div>
                  )}

                  {/* Reply form (only for incoming emails) */}
                  {selectedEmail.direction === "incoming" && showReplyForm && (
                    <div className="space-y-3 pt-2">
                      <Separator />
                      <div>
                        <p className="text-xs text-muted-foreground uppercase font-medium mb-2">{t("emailLogs.dialog.replyTo")} {selectedEmail.from_name || selectedEmail.from_email}</p>
                        <Textarea
                          placeholder={t("emailLogs.dialog.replyPlaceholder")}
                          value={replyMessage}
                          onChange={(e) => setReplyMessage(e.target.value)}
                          rows={5}
                          className="resize-none"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setShowReplyForm(false);
                            setReplyMessage("");
                          }}
                          disabled={replyMutation.isPending}
                        >
                          {t("emailLogs.dialog.cancel")}
                        </Button>
                        <Button
                          size="sm"
                          onClick={handleSendReply}
                          disabled={!replyMessage.trim() || replyMutation.isPending}
                        >
                          {replyMutation.isPending ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              {t("emailLogs.dialog.sending")}
                            </>
                          ) : (
                            <>
                              <Send className="h-4 w-4 mr-2" />
                              {t("emailLogs.dialog.sendReply")}
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>

              {/* Reply button (only for incoming emails) */}
              {selectedEmail.direction === "incoming" && !showReplyForm && (
                <div className="pt-4 border-t mt-4">
                  <Button
                    onClick={() => setShowReplyForm(true)}
                    className="w-full"
                  >
                    <Reply className="h-4 w-4 mr-2" />
                    {t("emailLogs.dialog.replyButton")}
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}