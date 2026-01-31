import { useState, useEffect, useCallback, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSuperadminT } from "@/hooks/useSuperadminT";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { format } from "date-fns";
import { nb, enUS, sv } from "date-fns/locale";
import {
  Headphones,
  Search,
  Ticket,
  Mail,
  MessageSquare,
  Clock,
  CheckCircle,
  AlertCircle,
  User,
  Building2,
  Send,
  StickyNote,
  Star,
  Phone,
  MessageCircle,
  ArrowDownLeft,
  ArrowUpRight,
  LayoutList,
  Columns,
  RefreshCw,
  Reply,
  Loader2,
  Plus,
  X,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { ComposeEmailDialog } from "@/components/superadmin/ComposeEmailDialog";

// Types
type TicketStatus = "open" | "in_progress" | "waiting_for_customer" | "resolved" | "closed";
type TicketPriority = "low" | "normal" | "high" | "urgent";
type ChannelType = "email" | "chat" | "phone" | "internal";
type ViewMode = "unified" | "master-detail";
type ItemFilter = "all" | "tickets" | "emails";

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
  origin_channel?: ChannelType;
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
  channel: ChannelType;
  email_log_id: string | null;
  created_at: string;
}

interface EmailLog {
  id: string;
  direction: "incoming" | "outgoing";
  email_type: string;
  from_email: string;
  from_name: string | null;
  to_email: string;
  to_name: string | null;
  subject: string | null;
  body_preview: string | null;
  status: string;
  error_message: string | null;
  ticket_id: string | null;
  organization_id: string | null;
  profile_id: string | null;
  created_at: string;
  organization?: { name: string } | null;
  ticket?: { ticket_number: string } | null;
}

type UnifiedItem = {
  type: "ticket" | "email";
  id: string;
  created_at: string;
  subject: string;
  from_name: string | null;
  from_email: string;
  status: string;
  organization?: { name: string } | null;
  priority?: TicketPriority;
  ticket_number?: string;
  direction?: "incoming" | "outgoing";
  email_type?: string;
  origin_channel?: ChannelType;
  original: SupportTicket | EmailLog;
};

// Icon configs (labels will come from translations)
const statusIconConfig: Record<TicketStatus, { bg: string; text: string; icon: React.ElementType }> = {
  open: { bg: "bg-sky-100 dark:bg-sky-950", text: "text-sky-700 dark:text-sky-300", icon: AlertCircle },
  in_progress: { bg: "bg-amber-100 dark:bg-amber-950", text: "text-amber-700 dark:text-amber-300", icon: Clock },
  waiting_for_customer: { bg: "bg-orange-100 dark:bg-orange-950", text: "text-orange-700 dark:text-orange-300", icon: User },
  resolved: { bg: "bg-emerald-100 dark:bg-emerald-950", text: "text-emerald-700 dark:text-emerald-300", icon: CheckCircle },
  closed: { bg: "bg-slate-100 dark:bg-slate-800", text: "text-slate-600 dark:text-slate-400", icon: CheckCircle },
};

const priorityDotConfig: Record<TicketPriority, string> = {
  low: "bg-slate-400",
  normal: "bg-blue-500",
  high: "bg-orange-500",
  urgent: "bg-red-500",
};

const channelIconConfig: Record<ChannelType, { icon: React.ElementType; color: string }> = {
  email: { icon: Mail, color: "text-blue-500" },
  chat: { icon: MessageCircle, color: "text-emerald-500" },
  phone: { icon: Phone, color: "text-purple-500" },
  internal: { icon: StickyNote, color: "text-yellow-600" },
};

export default function SuperAdminSupportCenter() {
  const { t, i18n } = useSuperadminT();
  const queryClient = useQueryClient();
  const [viewMode, setViewMode] = useState<ViewMode>("master-detail");
  const [searchQuery, setSearchQuery] = useState("");
  const [itemFilter, setItemFilter] = useState<ItemFilter>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedItem, setSelectedItem] = useState<UnifiedItem | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);
  const listContainerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  
  // Reply state
  const [replyMessage, setReplyMessage] = useState("");
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [replyChannel, setReplyChannel] = useState<ChannelType>("chat");

  const dateLocale = i18n.language === 'sv' ? sv : i18n.language === 'en' ? enUS : nb;

  // Fetch support staff
  const { data: supportStaff } = useQuery({
    queryKey: ["support-staff"],
    queryFn: async () => {
      const { data: roles } = await supabase
        .from("user_roles")
        .select("user_id")
        .in("role", ["super_admin", "admin"]);
      
      if (!roles?.length) return [];
      
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name, email, user_id")
        .in("user_id", roles.map(r => r.user_id));
      
      return profiles || [];
    },
  });

  // Fetch tickets with origin channel from first message
  const { data: tickets, isLoading: ticketsLoading } = useQuery({
    queryKey: ["support-tickets-unified", statusFilter],
    queryFn: async () => {
      let query = supabase
        .from("support_tickets")
        .select(`*, organization:organizations(name), profile:profiles!support_tickets_profile_id_fkey(full_name), assigned_profile:profiles!support_tickets_assigned_to_fkey(full_name)`)
        .order("created_at", { ascending: false })
        .limit(100);

      if (statusFilter !== "all") {
        query = query.eq("status", statusFilter);
      }

      const { data, error } = await query;
      if (error) throw error;
      
      // Fetch origin channel for each ticket (first message's channel)
      const ticketsWithOrigin = await Promise.all(
        (data || []).map(async (ticket) => {
          const { data: firstMessage } = await supabase
            .from("ticket_messages")
            .select("channel")
            .eq("ticket_id", ticket.id)
            .eq("sender_type", "customer")
            .order("created_at", { ascending: true })
            .limit(1)
            .single();
          
          return {
            ...ticket,
            origin_channel: (firstMessage?.channel as ChannelType) || "chat",
          };
        })
      );
      
      return ticketsWithOrigin as SupportTicket[];
    },
  });

  // Fetch emails (only incoming without ticket_id for unified view)
  const { data: emails, isLoading: emailsLoading } = useQuery({
    queryKey: ["email-logs-unified"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("email_logs")
        .select(`*, organization:organizations(name), ticket:support_tickets(ticket_number)`)
        .eq("direction", "incoming")
        .is("ticket_id", null) // Only emails not linked to a ticket
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      return data as EmailLog[];
    },
  });

  // Fetch messages for selected ticket
  const { data: messages } = useQuery({
    queryKey: ["ticket-messages-unified", selectedItem?.id],
    queryFn: async () => {
      if (!selectedItem || selectedItem.type !== "ticket") return [];
      const { data, error } = await supabase
        .from("ticket_messages")
        .select("*")
        .eq("ticket_id", selectedItem.id)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data as TicketMessage[];
    },
    enabled: !!selectedItem && selectedItem.type === "ticket",
  });

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel('support-center-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ticket_messages' }, () => {
        if (selectedItem?.type === "ticket") {
          queryClient.invalidateQueries({ queryKey: ["ticket-messages-unified", selectedItem.id] });
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'support_tickets' }, () => {
        queryClient.invalidateQueries({ queryKey: ["support-tickets-unified"] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'email_logs' }, () => {
        queryClient.invalidateQueries({ queryKey: ["email-logs-unified"] });
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [selectedItem, queryClient]);


  // Mutations
  const updateTicketStatusMutation = useMutation({
    mutationFn: async ({ ticketId, status }: { ticketId: string; status: TicketStatus }) => {
      const updates: Record<string, unknown> = { status };
      if (status === "resolved") updates.resolved_at = new Date().toISOString();
      if (status === "closed") updates.closed_at = new Date().toISOString();
      const { error } = await supabase.from("support_tickets").update(updates).eq("id", ticketId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["support-tickets-unified"] });
      toast.success(t("supportCenter.statusUpdated"));
    },
  });

  const updateTicketPriorityMutation = useMutation({
    mutationFn: async ({ ticketId, priority }: { ticketId: string; priority: TicketPriority }) => {
      const { error } = await supabase.from("support_tickets").update({ priority }).eq("id", ticketId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["support-tickets-unified"] });
      toast.success(t("supportCenter.priorityUpdated"));
    },
  });

  const updateTicketAssignmentMutation = useMutation({
    mutationFn: async ({ ticketId, assignedTo }: { ticketId: string; assignedTo: string | null }) => {
      const { error } = await supabase.from("support_tickets").update({ assigned_to: assignedTo }).eq("id", ticketId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["support-tickets-unified"] });
      toast.success(t("supportCenter.assignmentUpdated"));
    },
  });

  const sendReplyMutation = useMutation({
    mutationFn: async () => {
      if (!selectedItem || !replyMessage.trim()) return;
      
      if (selectedItem.type === "ticket") {
        const { data: { user } } = await supabase.auth.getUser();
        const channel = isInternalNote ? "internal" : replyChannel;
        
        if (channel === "email" && !isInternalNote) {
          const { error } = await supabase.functions.invoke("send-ticket-reply", {
            body: { ticketId: selectedItem.id, message: replyMessage },
          });
          if (error) throw new Error(error.message || t("supportCenter.couldNotSendEmail"));
          return;
        }
        
        const ticket = selectedItem.original as SupportTicket;
        const { error } = await supabase.from("ticket_messages").insert({
          ticket_id: selectedItem.id,
          sender_type: "staff",
          sender_id: user?.id,
          message: replyMessage,
          is_internal_note: isInternalNote,
          channel: channel,
        });
        if (error) throw error;

        if (ticket.status === "open" && !isInternalNote) {
          await supabase.from("support_tickets").update({ status: "in_progress" }).eq("id", selectedItem.id);
        }
      } else {
        // Email reply
        const email = selectedItem.original as EmailLog;
        const noSubject = t("supportCenter.noSubject");
        const replySubject = email.subject?.startsWith("Re:") ? email.subject : `Re: ${email.subject || noSubject}`;
        
        const { error } = await supabase.functions.invoke("send-email", {
          body: {
            toEmail: email.from_email,
            toName: email.from_name,
            subject: replySubject,
            message: replyMessage,
          },
        });
        if (error) throw new Error(error.message || t("supportCenter.couldNotSendEmail"));
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ticket-messages-unified"] });
      queryClient.invalidateQueries({ queryKey: ["support-tickets-unified"] });
      queryClient.invalidateQueries({ queryKey: ["email-logs-unified"] });
      setReplyMessage("");
      setIsInternalNote(false);
      toast.success(isInternalNote ? t("supportCenter.internalNoteAdded") : t("supportCenter.replySent"));
    },
    onError: (error: Error) => {
      console.error("Error sending reply:", error);
      toast.error(t(getErrorMessage(error, "ticket")));
    },
  });

  // Convert to unified items
  const unifiedItems: UnifiedItem[] = [
    ...(itemFilter !== "emails" ? (tickets?.map(t => ({
      type: "ticket" as const,
      id: t.id,
      created_at: t.created_at,
      subject: t.subject,
      from_name: t.sender_name,
      from_email: t.sender_email,
      status: t.status,
      organization: t.organization,
      priority: t.priority,
      ticket_number: t.ticket_number,
      origin_channel: t.origin_channel,
      original: t,
    })) || []) : []),
    ...(itemFilter !== "tickets" ? (emails?.map(e => ({
      type: "email" as const,
      id: e.id,
      created_at: e.created_at,
      subject: e.subject || t("common.noSubject"),
      from_name: e.from_name,
      from_email: e.from_email,
      status: e.status,
      organization: e.organization,
      direction: e.direction,
      email_type: e.email_type,
      original: e,
    })) || []) : []),
  ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  // Filter items
  const filteredItems = unifiedItems.filter(item => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.subject.toLowerCase().includes(q) ||
      item.from_email.toLowerCase().includes(q) ||
      item.from_name?.toLowerCase().includes(q) ||
      item.ticket_number?.toLowerCase().includes(q) ||
      item.organization?.name?.toLowerCase().includes(q)
    );
  });

  // Keyboard navigation
  const handleKeyboardNavigation = useCallback((e: KeyboardEvent) => {
    // Don't handle if user is typing in an input/textarea
    const activeEl = document.activeElement;
    if (activeEl?.tagName === 'INPUT' || activeEl?.tagName === 'TEXTAREA') {
      return;
    }

    const items = filteredItems;
    if (!items.length) return;

    switch (e.key) {
      case 'ArrowDown':
      case 'j': // Vim-style navigation
        e.preventDefault();
        setFocusedIndex(prev => {
          const nextIndex = prev < items.length - 1 ? prev + 1 : prev;
          return nextIndex;
        });
        break;
      case 'ArrowUp':
      case 'k': // Vim-style navigation
        e.preventDefault();
        setFocusedIndex(prev => {
          const nextIndex = prev > 0 ? prev - 1 : 0;
          return nextIndex;
        });
        break;
      case 'Enter':
      case ' ': // Space to toggle
        e.preventDefault();
        if (focusedIndex >= 0 && focusedIndex < items.length) {
          const item = items[focusedIndex];
          setSelectedItem(selectedItem?.id === item.id ? null : item);
        }
        break;
      case 'Escape':
        e.preventDefault();
        setSelectedItem(null);
        break;
      case 'Home':
        e.preventDefault();
        setFocusedIndex(0);
        break;
      case 'End':
        e.preventDefault();
        setFocusedIndex(items.length - 1);
        break;
    }
  }, [filteredItems, focusedIndex, selectedItem]);

  // Scroll focused item into view
  useEffect(() => {
    if (focusedIndex >= 0 && filteredItems[focusedIndex]) {
      const itemId = filteredItems[focusedIndex].id;
      const itemEl = itemRefs.current.get(itemId);
      if (itemEl) {
        itemEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }, [focusedIndex, filteredItems]);

  // Register keyboard listener
  useEffect(() => {
    window.addEventListener('keydown', handleKeyboardNavigation);
    return () => window.removeEventListener('keydown', handleKeyboardNavigation);
  }, [handleKeyboardNavigation]);

  // Reset focused index when filter changes
  useEffect(() => {
    setFocusedIndex(-1);
  }, [searchQuery, itemFilter, statusFilter]);

  // Stats
  const openTickets = tickets?.filter(t => t.status === "open").length || 0;
  const inProgressTickets = tickets?.filter(t => t.status === "in_progress").length || 0;
  const unhandledEmails = emails?.length || 0;

  const isLoading = ticketsLoading || emailsLoading;

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ["support-tickets-unified"] });
    queryClient.invalidateQueries({ queryKey: ["email-logs-unified"] });
  };

  // Render item row
  const renderItemRow = (item: UnifiedItem, isSelected: boolean) => {
    const isTicket = item.type === "ticket";
    const ticket = isTicket ? item.original as SupportTicket : null;
    const originChannel = isTicket ? (item.origin_channel || "chat") : "email";
    const OriginIcon = channelIconConfig[originChannel]?.icon || MessageCircle;
    const originColor = channelIconConfig[originChannel]?.color || "text-gray-500";
    const originLabel = t(`supportCenter.channel.${originChannel}`) || t("supportCenter.unknown");

    return (
      <div
        key={item.id}
        onClick={() => setSelectedItem(item)}
        className={`p-3 border-b cursor-pointer transition-colors ${
          isSelected 
            ? "bg-primary/10 border-l-2 border-l-primary" 
            : "hover:bg-muted/50"
        }`}
      >
        <div className="flex items-start gap-3">
          <div className="relative">
            <div className={`p-1.5 rounded ${isTicket ? "bg-blue-100 dark:bg-blue-900" : "bg-sky-100 dark:bg-sky-900"}`}>
              {isTicket ? (
                <Ticket className="h-4 w-4 text-blue-600" />
              ) : (
                <ArrowDownLeft className="h-4 w-4 text-sky-600" />
              )}
            </div>
            {/* Origin channel indicator */}
            {isTicket && (
              <div 
                className="absolute -bottom-1 -right-1 bg-background rounded-full p-0.5 border shadow-sm"
                title={t("supportCenter.createdVia", { channel: originLabel })}
              >
                <OriginIcon className={`h-2.5 w-2.5 ${originColor}`} />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              {isTicket && item.ticket_number && (
                <span className="text-xs font-mono text-muted-foreground">{item.ticket_number}</span>
              )}
              {ticket && (
                <span className={`w-1.5 h-1.5 rounded-full ${priorityDotConfig[ticket.priority]}`} />
              )}
              {/* Origin channel badge */}
              {isTicket && (
                <Badge variant="outline" className={`text-[10px] px-1 py-0 h-4 ${originColor} border-current/30`}>
                  <OriginIcon className="h-2.5 w-2.5 mr-0.5" />
                  {originLabel}
                </Badge>
              )}
              <span className="text-xs text-muted-foreground ml-auto">
                {format(new Date(item.created_at), "d. MMM HH:mm", { locale: dateLocale })}
              </span>
            </div>
            <p className="font-medium text-sm truncate">{item.subject}</p>
            <p className="text-xs text-muted-foreground truncate">
              {item.from_name || item.from_email}
            </p>
            <div className="flex items-center gap-2 mt-1.5">
              {isTicket && ticket && (
                <Badge className={`text-xs ${statusIconConfig[ticket.status].bg} ${statusIconConfig[ticket.status].text} border-0`}>
                  {t(`supportCenter.status.${ticket.status}`)}
                </Badge>
              )}
              {item.organization && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Building2 className="h-3 w-3" />
                  {item.organization.name}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render detail panel
  const renderDetailPanel = () => {
    if (!selectedItem) {
      return (
        <div className="flex-1 flex items-center justify-center text-muted-foreground">
          <div className="text-center">
            <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>{t("supportCenter.selectItemToView")}</p>
          </div>
        </div>
      );
    }

    const isTicket = selectedItem.type === "ticket";
    const ticket = isTicket ? selectedItem.original as SupportTicket : null;
    const email = !isTicket ? selectedItem.original as EmailLog : null;

    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b bg-muted/30">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              {isTicket ? (
                <Ticket className="h-5 w-5 text-blue-600" />
              ) : (
                <Mail className="h-5 w-5 text-sky-600" />
              )}
              <span className="font-mono text-sm text-muted-foreground">
                {ticket?.ticket_number || t("supportCenter.email")}
              </span>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setSelectedItem(null)}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <h2 className="font-semibold text-lg">{selectedItem.subject}</h2>
          <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
            <User className="h-4 w-4" />
            <span>{selectedItem.from_name || selectedItem.from_email}</span>
            {selectedItem.organization && (
              <>
                <span>•</span>
                <Building2 className="h-4 w-4" />
                <span>{selectedItem.organization.name}</span>
              </>
            )}
          </div>

          {/* Ticket controls */}
          {isTicket && ticket && (
            <div className="flex flex-wrap gap-3 mt-4">
              <Select
                value={ticket.status}
                onValueChange={(value) => updateTicketStatusMutation.mutate({ ticketId: ticket.id, status: value as TicketStatus })}
              >
                <SelectTrigger className="w-[160px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">{t("supportCenter.status.open")}</SelectItem>
                  <SelectItem value="in_progress">{t("supportCenter.status.in_progress")}</SelectItem>
                  <SelectItem value="waiting_for_customer">{t("supportCenter.status.waiting_for_customer")}</SelectItem>
                  <SelectItem value="resolved">{t("supportCenter.status.resolved")}</SelectItem>
                  <SelectItem value="closed">{t("supportCenter.status.closed")}</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={ticket.priority}
                onValueChange={(value) => updateTicketPriorityMutation.mutate({ ticketId: ticket.id, priority: value as TicketPriority })}
              >
                <SelectTrigger className="w-[130px]">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${priorityDotConfig[ticket.priority]}`} />
                    {t(`supportCenter.priority.${ticket.priority}`)}
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(priorityDotConfig) as TicketPriority[]).map((key) => (
                    <SelectItem key={key} value={key}>
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${priorityDotConfig[key]}`} />
                        {t(`supportCenter.priority.${key}`)}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={ticket.assigned_to || "unassigned"}
                onValueChange={(value) => updateTicketAssignmentMutation.mutate({ ticketId: ticket.id, assignedTo: value === "unassigned" ? null : value })}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder={t("supportCenter.notAssigned")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">{t("supportCenter.notAssigned")}</SelectItem>
                  {supportStaff?.map((staff) => (
                    <SelectItem key={staff.id} value={staff.id}>
                      {staff.full_name || staff.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        {/* Messages / Content */}
        <ScrollArea className="flex-1 p-4">
          {isTicket ? (
            <div className="space-y-4">
              {messages?.map((msg) => {
                const channel = (msg.channel || "chat") as ChannelType;
                const ChannelIcon = channelIconConfig[channel]?.icon || MessageCircle;
                const channelColor = channelIconConfig[channel]?.color || "text-muted-foreground";
                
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
                          {msg.sender_type === "customer" ? msg.sender_name || msg.sender_email : t("supportCenter.support")}
                        </span>
                        <Badge variant="outline" className="text-xs gap-1">
                          {t(`supportCenter.channel.${channel}`)}
                        </Badge>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(msg.created_at), "d. MMM HH:mm", { locale: dateLocale })}
                      </span>
                    </div>
                    <p className="text-sm whitespace-pre-wrap">{msg.message}</p>
                  </div>
                );
              })}
              {messages?.length === 0 && (
                <p className="text-center text-muted-foreground py-8">{t("supportCenter.noMessagesYet")}</p>
              )}
            </div>
          ) : email ? (
            <div className="space-y-4">
              <div className="bg-muted/50 rounded-lg p-4">
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase mb-1">{t("supportCenter.from")}</p>
                    <p className="font-medium">{email.from_name || email.from_email}</p>
                    {email.from_name && <p className="text-sm text-muted-foreground">{email.from_email}</p>}
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase mb-1">{t("supportCenter.to")}</p>
                    <p className="font-medium">{email.to_name || email.to_email}</p>
                    {email.to_name && <p className="text-sm text-muted-foreground">{email.to_email}</p>}
                  </div>
                </div>
                {email.body_preview && (
                  <div className="pt-4 border-t">
                    <p className="text-sm whitespace-pre-wrap">{email.body_preview}</p>
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </ScrollArea>

        {/* Reply form */}
        <div className="p-4 border-t bg-background">
          <Textarea
            placeholder={
              isTicket
                ? isInternalNote ? t("supportCenter.writeInternalNote") : t("supportCenter.writeReply", { channel: t(`supportCenter.channel.${replyChannel}`) })
                : t("supportCenter.writeEmailReply")
            }
            value={replyMessage}
            onChange={(e) => setReplyMessage(e.target.value)}
            rows={3}
            className="mb-3"
          />
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {isTicket && (
                <>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isInternalNote}
                      onChange={(e) => setIsInternalNote(e.target.checked)}
                      className="rounded"
                    />
                    <StickyNote className="h-4 w-4 text-yellow-600" />
                    {t("supportCenter.internalNote")}
                  </label>
                  
                  {!isInternalNote && (
                    <Select value={replyChannel} onValueChange={(v) => setReplyChannel(v as ChannelType)}>
                      <SelectTrigger className="w-[130px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="chat">
                          <div className="flex items-center gap-2">
                            <MessageCircle className="h-4 w-4 text-emerald-500" />
                            {t("supportCenter.channel.chat")}
                          </div>
                        </SelectItem>
                        <SelectItem value="email">
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-blue-500" />
                            {t("supportCenter.channel.email")}
                          </div>
                        </SelectItem>
                        <SelectItem value="phone">
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-purple-500" />
                            {t("supportCenter.channel.phone")}
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </>
              )}
            </div>
            
            <Button
              onClick={() => sendReplyMutation.mutate()}
              disabled={!replyMessage.trim() || sendReplyMutation.isPending}
            >
              {sendReplyMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t("supportCenter.sending")}
                </>
              ) : (
                <>
                  {isTicket && isInternalNote ? (
                    <StickyNote className="h-4 w-4 mr-2" />
                  ) : (
                    <Send className="h-4 w-4 mr-2" />
                  )}
                  {isTicket && isInternalNote ? t("supportCenter.addNote") : t("supportCenter.sendReply")}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Headphones className="h-6 w-6 text-primary" />
            {t("supportCenter.title")}
          </h1>
          <p className="text-muted-foreground">
            {t("supportCenter.subtitle")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-blue-500/10 text-blue-600">
            {t("supportCenter.openTickets", { count: openTickets })}
          </Badge>
          <Badge variant="outline" className="bg-amber-500/10 text-amber-600">
            {t("supportCenter.inProgress", { count: inProgressTickets })}
          </Badge>
          <Badge variant="outline" className="bg-sky-500/10 text-sky-600">
            {t("supportCenter.unhandledEmails", { count: unhandledEmails })}
          </Badge>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap gap-3 items-center bg-white dark:bg-slate-900 rounded-lg border p-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("supportCenter.searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <Tabs value={itemFilter} onValueChange={(v) => setItemFilter(v as ItemFilter)}>
          <TabsList>
            <TabsTrigger value="all">{t("supportCenter.filterAll")}</TabsTrigger>
            <TabsTrigger value="tickets">{t("supportCenter.filterTickets")}</TabsTrigger>
            <TabsTrigger value="emails">{t("supportCenter.filterEmails")}</TabsTrigger>
          </TabsList>
        </Tabs>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder={t("supportCenter.allStatuses")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("supportCenter.allStatuses")}</SelectItem>
            <SelectItem value="open">{t("supportCenter.status.open")}</SelectItem>
            <SelectItem value="in_progress">{t("supportCenter.status.in_progress")}</SelectItem>
            <SelectItem value="waiting_for_customer">{t("supportCenter.status.waiting_for_customer")}</SelectItem>
            <SelectItem value="resolved">{t("supportCenter.status.resolved")}</SelectItem>
            <SelectItem value="closed">{t("supportCenter.status.closed")}</SelectItem>
          </SelectContent>
        </Select>

        <Separator orientation="vertical" className="h-8" />

        <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
          <Button
            variant={viewMode === "unified" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("unified")}
          >
            <LayoutList className="h-4 w-4 mr-1" />
            {t("supportCenter.viewList")}
          </Button>
          <Button
            variant={viewMode === "master-detail" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("master-detail")}
          >
            <Columns className="h-4 w-4 mr-1" />
            {t("supportCenter.viewSplit")}
          </Button>
        </div>

        <ComposeEmailDialog onEmailSent={handleRefresh} />

        <Button variant="outline" size="icon" onClick={handleRefresh}>
          <RefreshCw className="h-4 w-4" />
        </Button>

        {/* Keyboard shortcuts hint */}
        <div className="hidden lg:flex items-center gap-1 text-xs text-muted-foreground border-l pl-3 ml-1">
          <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px] font-mono">↑↓</kbd>
          <span>{t("supportCenter.keyboardNav")}</span>
          <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px] font-mono ml-2">Enter</kbd>
          <span>{t("supportCenter.keyboardOpen")}</span>
          <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px] font-mono ml-2">Esc</kbd>
          <span>{t("supportCenter.keyboardClose")}</span>
        </div>
      </div>

      {/* Main content */}
      {viewMode === "unified" ? (
        /* Unified inbox - list with inline expansion */
        <div className="bg-white dark:bg-slate-900 rounded-lg border">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">{t("supportCenter.loading")}</div>
          ) : filteredItems.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">{t("supportCenter.noItemsFound")}</div>
          ) : (
            <ScrollArea className="h-[calc(100vh-280px)]" ref={listContainerRef}>
              {filteredItems.map((item, index) => {
                const isExpanded = selectedItem?.id === item.id;
                const isFocused = focusedIndex === index;
                const originChannel = item.origin_channel || "chat";
                const OriginIcon = channelIconConfig[originChannel]?.icon || MessageCircle;
                const originColor = channelIconConfig[originChannel]?.color || "text-gray-500";
                
                return (
                  <div 
                    key={item.id}
                    ref={(el) => {
                      if (el) itemRefs.current.set(item.id, el);
                      else itemRefs.current.delete(item.id);
                    }}
                  >
                    {/* Row with expand/collapse toggle */}
                    <div
                      onClick={() => {
                        setSelectedItem(isExpanded ? null : item);
                        setFocusedIndex(index);
                      }}
                      className={`p-3 border-b cursor-pointer transition-colors ${
                        isExpanded 
                          ? "bg-primary/10 border-l-2 border-l-primary" 
                          : isFocused
                            ? "bg-accent/50 ring-2 ring-primary/50 ring-inset"
                            : "hover:bg-muted/50"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {/* Origin indicator */}
                        <div className="relative">
                          <div className={`p-1.5 rounded ${item.type === "ticket" ? "bg-blue-100 dark:bg-blue-900" : "bg-sky-100 dark:bg-sky-900"}`}>
                            {item.type === "ticket" ? (
                              <Ticket className="h-4 w-4 text-blue-600" />
                            ) : (
                              <ArrowDownLeft className="h-4 w-4 text-sky-600" />
                            )}
                          </div>
                          {item.type === "ticket" && item.origin_channel && (
                            <div 
                              className="absolute -bottom-1 -right-1 bg-background rounded-full p-0.5 border shadow-sm"
                              title={t("supportCenter.createdVia", { channel: t(`supportCenter.channel.${item.origin_channel}`) })}
                            >
                              <OriginIcon className={`h-2.5 w-2.5 ${originColor}`} />
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            {item.type === "ticket" && item.ticket_number && (
                              <span className="text-xs font-mono text-muted-foreground">{item.ticket_number}</span>
                            )}
                            {item.type === "ticket" && item.priority && (
                              <span className={`w-1.5 h-1.5 rounded-full ${priorityDotConfig[item.priority]}`} />
                            )}
                            {item.type === "ticket" && item.origin_channel && (
                              <Badge variant="outline" className={`text-[10px] px-1 py-0 h-4 ${originColor} border-current/30`}>
                                <OriginIcon className="h-2.5 w-2.5 mr-0.5" />
                                {t(`supportCenter.channel.${item.origin_channel}`)}
                              </Badge>
                            )}
                            <span className="text-xs text-muted-foreground ml-auto">
                              {format(new Date(item.created_at), "d. MMM HH:mm", { locale: dateLocale })}
                            </span>
                          </div>
                          <p className="font-medium text-sm truncate">{item.subject}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {item.from_name || item.from_email}
                          </p>
                          <div className="flex items-center gap-2 mt-1.5">
                            {item.type === "ticket" && (
                              <Badge className={`text-xs ${statusIconConfig[item.status as TicketStatus]?.bg || ''} ${statusIconConfig[item.status as TicketStatus]?.text || ''} border-0`}>
                                {t(`supportCenter.status.${item.status}`)}
                              </Badge>
                            )}
                            {item.organization && (
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Building2 className="h-3 w-3" />
                                {item.organization.name}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Expand/Collapse indicator */}
                        <div className="flex items-center">
                          {isExpanded ? (
                            <ChevronUp className="h-5 w-5 text-muted-foreground" />
                          ) : (
                            <ChevronDown className="h-5 w-5 text-muted-foreground" />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Inline expanded detail panel */}
                    <Collapsible open={isExpanded}>
                      <CollapsibleContent>
                        <div className="border-b border-l-2 border-l-primary bg-muted/30">
                          {renderDetailPanel()}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  </div>
                );
              })}
            </ScrollArea>
          )}
        </div>
      ) : (
        /* Master-detail view */
        <div className="flex gap-4 h-[calc(100vh-280px)]">
          {/* List panel */}
          <div className="w-[400px] bg-white dark:bg-slate-900 rounded-lg border overflow-hidden flex flex-col">
            {isLoading ? (
              <div className="p-8 text-center text-muted-foreground">{t("supportCenter.loading")}</div>
            ) : filteredItems.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">{t("supportCenter.noItemsFound")}</div>
            ) : (
              <ScrollArea className="flex-1">
                {filteredItems.map((item, index) => (
                  <div
                    key={item.id}
                    ref={(el) => {
                      if (el) itemRefs.current.set(item.id, el);
                      else itemRefs.current.delete(item.id);
                    }}
                    onClick={() => setFocusedIndex(index)}
                    className={focusedIndex === index && selectedItem?.id !== item.id ? "ring-2 ring-primary/50 ring-inset" : ""}
                  >
                    {renderItemRow(item, selectedItem?.id === item.id)}
                  </div>
                ))}
              </ScrollArea>
            )}
          </div>

          {/* Detail panel */}
          <div className="flex-1 bg-white dark:bg-slate-900 rounded-lg border overflow-hidden flex flex-col">
            {renderDetailPanel()}
          </div>
        </div>
      )}
    </div>
  );
}
