import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { format } from "date-fns";
import { nb, enUS, sv } from "date-fns/locale";
import {
  Ticket,
  Search,
  MessageSquare,
  Clock,
  CheckCircle,
  AlertCircle,
  User,
  Building2,
  Send,
  StickyNote,
  Star,
  Mail,
  Phone,
  MessageCircle,
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { handleError } from "@/lib/errorHandler";

type TicketStatus = "open" | "in_progress" | "waiting_for_customer" | "resolved" | "closed";
type TicketPriority = "low" | "normal" | "high" | "urgent";

interface SupportTicket {
  id: string;
  ticket_number: string;
  organization_id: string | null;
  profile_id: string | null;
  sender_email: string;
  sender_name: string | null;
  subject: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: string | null;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
  closed_at: string | null;
  rating: number | null;
  rating_comment: string | null;
  rated_at: string | null;
  organization?: { name: string } | null;
  profile?: { full_name: string } | null;
  assigned_profile?: { full_name: string } | null;
}

interface TicketMessage {
  id: string;
  ticket_id: string;
  sender_type: "customer" | "support" | "staff";
  sender_id: string | null;
  sender_email: string | null;
  sender_name: string | null;
  message: string;
  is_internal_note: boolean;
  channel: "email" | "chat" | "phone" | "internal";
  email_log_id: string | null;
  created_at: string;
}

type ChannelType = "email" | "chat" | "phone" | "internal";

export default function SuperAdminTickets() {
  const { t, i18n } = useSuperadminT();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [replyMessage, setReplyMessage] = useState("");
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [replyChannel, setReplyChannel] = useState<ChannelType>("chat");
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  const getDateLocale = () => {
    switch (i18n.language) {
      case 'sv': return sv;
      case 'en': return enUS;
      default: return nb;
    }
  };

  const channelConfig: Record<ChannelType, { label: string; icon: React.ElementType; color: string }> = {
    email: { label: t("tickets.channel.email"), icon: Mail, color: "text-blue-500" },
    chat: { label: t("tickets.channel.chat"), icon: MessageCircle, color: "text-emerald-500" },
    phone: { label: t("tickets.channel.phone"), icon: Phone, color: "text-purple-500" },
    internal: { label: t("tickets.channel.internal"), icon: StickyNote, color: "text-yellow-600" },
  };

  const statusConfig: Record<TicketStatus, { label: string; bg: string; text: string; icon: React.ElementType }> = {
    open: { label: t("tickets.status.open"), bg: "bg-sky-100 dark:bg-sky-950", text: "text-sky-700 dark:text-sky-300", icon: AlertCircle },
    in_progress: { label: t("tickets.status.in_progress"), bg: "bg-amber-100 dark:bg-amber-950", text: "text-amber-700 dark:text-amber-300", icon: Clock },
    waiting_for_customer: { label: t("tickets.status.waiting_for_customer"), bg: "bg-orange-100 dark:bg-orange-950", text: "text-orange-700 dark:text-orange-300", icon: User },
    resolved: { label: t("tickets.status.resolved"), bg: "bg-emerald-100 dark:bg-emerald-950", text: "text-emerald-700 dark:text-emerald-300", icon: CheckCircle },
    closed: { label: t("tickets.status.closed"), bg: "bg-slate-100 dark:bg-slate-800", text: "text-slate-600 dark:text-slate-400", icon: CheckCircle },
  };

  const priorityConfig: Record<TicketPriority, { label: string; bg: string; text: string; dot: string }> = {
    low: { label: t("tickets.priority.low"), bg: "bg-slate-100 dark:bg-slate-800", text: "text-slate-600 dark:text-slate-400", dot: "bg-slate-400" },
    normal: { label: t("tickets.priority.normal"), bg: "bg-blue-100 dark:bg-blue-950", text: "text-blue-700 dark:text-blue-300", dot: "bg-blue-500" },
    high: { label: t("tickets.priority.high"), bg: "bg-orange-100 dark:bg-orange-950", text: "text-orange-700 dark:text-orange-300", dot: "bg-orange-500" },
    urgent: { label: t("tickets.priority.urgent"), bg: "bg-red-100 dark:bg-red-950", text: "text-red-700 dark:text-red-300", dot: "bg-red-500" },
  };

  // Fetch support staff (admins and super_admins)
  const { data: supportStaff } = useQuery({
    queryKey: ["support-staff"],
    queryFn: async () => {
      // First get admin/super_admin user_ids
      const { data: roles, error: rolesError } = await supabase
        .from("user_roles")
        .select("user_id, role")
        .in("role", ["super_admin", "admin"]);
      
      if (rolesError) throw rolesError;
      if (!roles || roles.length === 0) return [];
      
      const userIds = [...new Set(roles.map(r => r.user_id))];
      
      // Then get their profiles
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("id, full_name, email, user_id")
        .in("user_id", userIds);
      
      if (profilesError) throw profilesError;
      
      return profiles || [];
    },
  });

  const { data: tickets, isLoading } = useQuery({
    queryKey: ["support-tickets", statusFilter],
    queryFn: async () => {
      let query = supabase
        .from("support_tickets")
        .select(`
          *,
          organization:organizations(name),
          profile:profiles!support_tickets_profile_id_fkey(full_name),
          assigned_profile:profiles!support_tickets_assigned_to_fkey(full_name, email)
        `)
        .order("created_at", { ascending: false });

      if (statusFilter !== "all") {
        query = query.eq("status", statusFilter);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as SupportTicket[];
    },
  });

  const { data: messages } = useQuery({
    queryKey: ["ticket-messages", selectedTicket?.id],
    queryFn: async () => {
      if (!selectedTicket) return [];
      const { data, error } = await supabase
        .from("ticket_messages")
        .select("*")
        .eq("ticket_id", selectedTicket.id)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data as TicketMessage[];
    },
    enabled: !!selectedTicket,
  });

  // Realtime subscription for ticket messages
  useEffect(() => {
    const channel = supabase
      .channel('ticket-messages-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'ticket_messages'
        },
        (payload) => {
          console.log('Realtime ticket_messages update:', payload);
          // Invalidate messages query if the message belongs to the selected ticket
          if (selectedTicket && payload.new && (payload.new as TicketMessage).ticket_id === selectedTicket.id) {
            queryClient.invalidateQueries({ queryKey: ["ticket-messages", selectedTicket.id] });
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'support_tickets'
        },
        (payload) => {
          console.log('Realtime support_tickets update:', payload);
          // Invalidate tickets query on any ticket change
          queryClient.invalidateQueries({ queryKey: ["support-tickets"] });
          
          // Update selected ticket if it was modified
          if (selectedTicket && payload.new && (payload.new as SupportTicket).id === selectedTicket.id) {
            setSelectedTicket(payload.new as SupportTicket);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedTicket, queryClient]);

  const updateStatusMutation = useMutation({
    mutationFn: async ({ ticketId, status }: { ticketId: string; status: TicketStatus }) => {
      const updates: Record<string, unknown> = { status };
      if (status === "resolved") {
        updates.resolved_at = new Date().toISOString();
      } else if (status === "closed") {
        updates.closed_at = new Date().toISOString();
      }
      const { error } = await supabase
        .from("support_tickets")
        .update(updates)
        .eq("id", ticketId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["support-tickets"] });
      toast.success(t("tickets.toast.statusUpdated"));
    },
    onError: () => {
      toast.error(t("tickets.toast.statusUpdateError"));
    },
  });

  const updatePriorityMutation = useMutation({
    mutationFn: async ({ ticketId, priority }: { ticketId: string; priority: TicketPriority }) => {
      const { error } = await supabase
        .from("support_tickets")
        .update({ priority })
        .eq("id", ticketId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["support-tickets"] });
      toast.success(t("tickets.toast.priorityUpdated"));
    },
    onError: () => {
      toast.error(t("tickets.toast.priorityUpdateError"));
    },
  });

  const updateAssignmentMutation = useMutation({
    mutationFn: async ({ ticketId, assignedTo }: { ticketId: string; assignedTo: string | null }) => {
      const { error } = await supabase
        .from("support_tickets")
        .update({ assigned_to: assignedTo })
        .eq("id", ticketId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["support-tickets"] });
      toast.success(t("tickets.toast.assignmentUpdated"));
    },
    onError: () => {
      toast.error(t("tickets.toast.assignmentUpdateError"));
    },
  });

  const sendReplyMutation = useMutation({
    mutationFn: async () => {
      if (!selectedTicket || !replyMessage.trim()) return;
      
      const { data: { user } } = await supabase.auth.getUser();
      const channel = isInternalNote ? "internal" : replyChannel;
      
      // If sending via email, use the edge function
      if (channel === "email" && !isInternalNote) {
        setIsSendingEmail(true);
        const { data: { session } } = await supabase.auth.getSession();
        const response = await supabase.functions.invoke("send-ticket-reply", {
          body: { ticketId: selectedTicket.id, message: replyMessage },
        });
        
        if (response.error) {
          throw new Error(response.error.message || t("tickets.toast.replyError"));
        }
        setIsSendingEmail(false);
        return; // The edge function handles inserting the message
      }
      
      // Otherwise, just insert the message directly (chat or internal note)
      const { error } = await supabase
        .from("ticket_messages")
        .insert({
          ticket_id: selectedTicket.id,
          sender_type: "staff",
          sender_id: user?.id,
          message: replyMessage,
          is_internal_note: isInternalNote,
          channel: channel,
        });
      if (error) throw error;

      // Update ticket status if it was open
      if (selectedTicket.status === "open" && !isInternalNote) {
        await supabase
          .from("support_tickets")
          .update({ status: "in_progress" })
          .eq("id", selectedTicket.id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ticket-messages"] });
      queryClient.invalidateQueries({ queryKey: ["support-tickets"] });
      setReplyMessage("");
      setIsInternalNote(false);
      setIsSendingEmail(false);
      const channelLabel = isInternalNote ? t("tickets.dialog.internalNote") : channelConfig[replyChannel].label;
      toast.success(isInternalNote ? t("tickets.toast.internalNoteAdded") : t("tickets.toast.replySent", { channel: channelLabel }));
    },
    onError: (error: Error) => {
      setIsSendingEmail(false);
      handleError(error, "ticket", (key) => toast.error(t(key)));
    },
  });

  const filteredTickets = tickets?.filter((ticket) => {
    if (!searchQuery) return true;
    const search = searchQuery.toLowerCase();
    return (
      ticket.ticket_number.toLowerCase().includes(search) ||
      ticket.subject.toLowerCase().includes(search) ||
      ticket.sender_email.toLowerCase().includes(search) ||
      ticket.sender_name?.toLowerCase().includes(search) ||
      ticket.organization?.name?.toLowerCase().includes(search)
    );
  });

  const openCount = tickets?.filter((t) => t.status === "open").length || 0;
  const inProgressCount = tickets?.filter((t) => t.status === "in_progress").length || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Ticket className="h-6 w-6" />
            {t("tickets.title")}
          </h1>
          <p className="text-muted-foreground">
            {t("tickets.subtitle")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-blue-500/10 text-blue-600">
            {openCount} {t("tickets.open")}
          </Badge>
          <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600">
            {inProgressCount} {t("tickets.inProgress")}
          </Badge>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("tickets.searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder={t("tickets.filterByStatus")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("tickets.allStatuses")}</SelectItem>
            <SelectItem value="open">{t("tickets.status.open")}</SelectItem>
            <SelectItem value="in_progress">{t("tickets.status.in_progress")}</SelectItem>
            <SelectItem value="waiting_for_customer">{t("tickets.status.waiting_for_customer")}</SelectItem>
            <SelectItem value="resolved">{t("tickets.status.resolved")}</SelectItem>
            <SelectItem value="closed">{t("tickets.status.closed")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tickets table */}
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[120px]">{t("tickets.table.ticketNo")}</TableHead>
              <TableHead>{t("tickets.table.subject")}</TableHead>
              <TableHead>{t("tickets.table.from")}</TableHead>
              <TableHead>{t("tickets.table.organization")}</TableHead>
              <TableHead>{t("tickets.table.status")}</TableHead>
              <TableHead>{t("tickets.table.priority")}</TableHead>
              <TableHead>{t("tickets.table.rating")}</TableHead>
              <TableHead>{t("tickets.table.created")}</TableHead>
              <TableHead className="w-[100px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-8">
                  {t("tickets.table.loading")}
                </TableCell>
              </TableRow>
            ) : filteredTickets?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                  {t("tickets.table.noTickets")}
                </TableCell>
              </TableRow>
            ) : (
              filteredTickets?.map((ticket) => {
                const StatusIcon = statusConfig[ticket.status].icon;
                return (
                  <TableRow
                    key={ticket.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => setSelectedTicket(ticket)}
                  >
                    <TableCell className="font-mono text-sm">
                      {ticket.ticket_number}
                    </TableCell>
                    <TableCell className="font-medium max-w-[300px] truncate">
                      {ticket.subject}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-sm">{ticket.sender_name || t("tickets.table.unknown")}</span>
                        <span className="text-xs text-muted-foreground">
                          {ticket.sender_email}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {ticket.organization ? (
                        <div className="flex items-center gap-1.5">
                          <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="text-sm">{ticket.organization.name}</span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-sm">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`${statusConfig[ticket.status].bg} ${statusConfig[ticket.status].text} border-0 min-w-[140px] justify-center`}
                      >
                        <StatusIcon className="h-3 w-3 mr-1.5" />
                        {statusConfig[ticket.status].label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`${priorityConfig[ticket.priority].bg} ${priorityConfig[ticket.priority].text} border-0 min-w-[90px] justify-center`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${priorityConfig[ticket.priority].dot} mr-1.5`} />
                        {priorityConfig[ticket.priority].label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {ticket.rating ? (
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`h-3.5 w-3.5 ${
                                star <= ticket.rating!
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-muted-foreground/30"
                              }`}
                            />
                          ))}
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-sm">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {format(new Date(ticket.created_at), "d. MMM yyyy HH:mm", { locale: getDateLocale() })}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTicket(ticket);
                        }}
                      >
                        <MessageSquare className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Ticket detail dialog */}
      <Dialog open={!!selectedTicket} onOpenChange={() => setSelectedTicket(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span className="font-mono text-sm text-muted-foreground">
                {selectedTicket?.ticket_number}
              </span>
              <span className="mx-2">•</span>
              {selectedTicket?.subject}
            </DialogTitle>
          </DialogHeader>

          {selectedTicket && (
            <div className="space-y-4">
              {/* Ticket info */}
              <div className="p-3 bg-muted/50 rounded-lg space-y-3">
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-sm">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span>{selectedTicket.sender_name || selectedTicket.sender_email}</span>
                    </div>
                    {selectedTicket.organization && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                        <Building2 className="h-4 w-4" />
                        <span>{selectedTicket.organization.name}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Status, Priority, Assignment row */}
                <div className="flex flex-wrap gap-3 pt-2 border-t">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">{t("tickets.dialog.statusLabel")}</span>
                    <Select
                      value={selectedTicket.status}
                      onValueChange={(value) =>
                        updateStatusMutation.mutate({
                          ticketId: selectedTicket.id,
                          status: value as TicketStatus,
                        })
                      }
                    >
                      <SelectTrigger className="w-[160px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="open">{t("tickets.status.open")}</SelectItem>
                        <SelectItem value="in_progress">{t("tickets.status.in_progress")}</SelectItem>
                        <SelectItem value="waiting_for_customer">{t("tickets.status.waiting_for_customer")}</SelectItem>
                        <SelectItem value="resolved">{t("tickets.status.resolved")}</SelectItem>
                        <SelectItem value="closed">{t("tickets.status.closed")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">{t("tickets.dialog.priorityLabel")}</span>
                    <Select
                      value={selectedTicket.priority}
                      onValueChange={(value) =>
                        updatePriorityMutation.mutate({
                          ticketId: selectedTicket.id,
                          priority: value as TicketPriority,
                        })
                      }
                    >
                      <SelectTrigger className="w-[130px]">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${priorityConfig[selectedTicket.priority].dot}`} />
                          <span>{priorityConfig[selectedTicket.priority].label}</span>
                        </div>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-gray-400" />
                            {t("tickets.priority.low")}
                          </div>
                        </SelectItem>
                        <SelectItem value="normal">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-blue-400" />
                            {t("tickets.priority.normal")}
                          </div>
                        </SelectItem>
                        <SelectItem value="high">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-orange-500" />
                            {t("tickets.priority.high")}
                          </div>
                        </SelectItem>
                        <SelectItem value="urgent">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-red-500" />
                            {t("tickets.priority.urgent")}
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">{t("tickets.dialog.assignedTo")}</span>
                    <Select
                      value={selectedTicket.assigned_to || "unassigned"}
                      onValueChange={(value) =>
                        updateAssignmentMutation.mutate({
                          ticketId: selectedTicket.id,
                          assignedTo: value === "unassigned" ? null : value,
                        })
                      }
                    >
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder={t("tickets.dialog.unassigned")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="unassigned">
                          <span className="text-muted-foreground">{t("tickets.dialog.unassigned")}</span>
                        </SelectItem>
                        {supportStaff?.map((staff) => (
                          <SelectItem key={staff.id} value={staff.id}>
                            {staff.full_name || staff.email}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Rating display for resolved/closed tickets */}
                {(selectedTicket.status === "resolved" || selectedTicket.status === "closed") && (
                  <div className="pt-3 border-t">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">{t("tickets.dialog.customerRating")}:</span>
                        {selectedTicket.rating ? (
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`h-4 w-4 ${
                                  star <= selectedTicket.rating!
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-muted-foreground/30"
                                }`}
                              />
                            ))}
                            <span className="text-sm font-medium ml-1">
                              {selectedTicket.rating}/5
                            </span>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground italic">
                            {t("tickets.dialog.notRatedYet")}
                          </span>
                        )}
                      </div>
                      {selectedTicket.rated_at && (
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(selectedTicket.rated_at), "d. MMM yyyy HH:mm", { locale: getDateLocale() })}
                        </span>
                      )}
                    </div>
                    {selectedTicket.rating_comment && (
                      <p className="mt-2 text-sm italic text-muted-foreground bg-muted/50 p-2 rounded">
                        "{selectedTicket.rating_comment}"
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Messages */}
              <ScrollArea className="h-[300px] border rounded-lg p-4">
                <div className="space-y-4">
                  {messages?.map((msg) => {
                    const channel = msg.channel || (msg.is_internal_note ? "internal" : "chat");
                    const ChannelIcon = channelConfig[channel]?.icon || MessageCircle;
                    const channelColor = channelConfig[channel]?.color || "text-muted-foreground";
                    
                    return (
                      <div
                        key={msg.id}
                        className={`p-3 rounded-lg ${
                          channel === "internal"
                            ? "bg-yellow-500/10 border border-yellow-500/30"
                            : msg.sender_type === "customer"
                            ? "bg-muted"
                            : "bg-primary/10 ml-8"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <ChannelIcon className={`h-3.5 w-3.5 ${channelColor}`} />
                            <span className="font-medium text-sm">
                              {msg.sender_type === "customer"
                                ? msg.sender_name || msg.sender_email
                                : "Support"}
                            </span>
                            <Badge variant="outline" className="text-xs gap-1">
                              <ChannelIcon className={`h-3 w-3 ${channelColor}`} />
                              {channelConfig[channel]?.label || channel}
                            </Badge>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(msg.created_at), "d. MMM HH:mm", { locale: getDateLocale() })}
                          </span>
                        </div>
                        <p className="text-sm whitespace-pre-wrap">{msg.message}</p>
                      </div>
                    );
                  })}
                  {messages?.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">
                      {t("tickets.dialog.noMessages")}
                    </p>
                  )}
                </div>
              </ScrollArea>

              {/* Reply form */}
              <div className="space-y-3">
                <Textarea
                  placeholder={isInternalNote ? t("tickets.dialog.writeInternalNote") : t("tickets.dialog.writeReply", { channel: channelConfig[replyChannel].label })}
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  rows={3}
                />
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isInternalNote}
                        onChange={(e) => setIsInternalNote(e.target.checked)}
                        className="rounded"
                      />
                      <StickyNote className="h-4 w-4 text-yellow-600" />
                      {t("tickets.dialog.internalNote")}
                    </label>
                    
                    {!isInternalNote && (
                      <Select value={replyChannel} onValueChange={(v) => setReplyChannel(v as ChannelType)}>
                        <SelectTrigger className="w-[140px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="chat">
                            <div className="flex items-center gap-2">
                              <MessageCircle className="h-4 w-4 text-emerald-500" />
                              {t("tickets.channel.chat")}
                            </div>
                          </SelectItem>
                          <SelectItem value="email">
                            <div className="flex items-center gap-2">
                              <Mail className="h-4 w-4 text-blue-500" />
                              {t("tickets.channel.email")}
                            </div>
                          </SelectItem>
                          <SelectItem value="phone">
                            <div className="flex items-center gap-2">
                              <Phone className="h-4 w-4 text-purple-500" />
                              {t("tickets.channel.phone")}
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                  
                  <Button
                    onClick={() => sendReplyMutation.mutate()}
                    disabled={!replyMessage.trim() || sendReplyMutation.isPending || isSendingEmail}
                  >
                    {(sendReplyMutation.isPending || isSendingEmail) ? (
                      <>{t("tickets.dialog.sending")}</>
                    ) : (
                      <>
                        {isInternalNote ? (
                          <StickyNote className="h-4 w-4 mr-2" />
                        ) : replyChannel === "email" ? (
                          <Mail className="h-4 w-4 mr-2" />
                        ) : (
                          <Send className="h-4 w-4 mr-2" />
                        )}
                        {isInternalNote ? t("tickets.dialog.addNote") : replyChannel === "email" ? t("tickets.dialog.sendEmail") : t("tickets.dialog.sendReply")}
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
