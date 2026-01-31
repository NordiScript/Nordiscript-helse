import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { getErrorMessage } from "@/lib/errorHandler";
import { format, Locale } from "date-fns";
import { nb, enGB, sv } from "date-fns/locale";
import { useTranslation } from "react-i18next";
import { Star, User, Clock, CheckCircle, AlertTriangle, MessageSquare, UserPlus } from "lucide-react";

const dateLocales: Record<string, Locale> = { no: nb, en: enGB, sv: sv };

interface RatingFollowup {
  id: string;
  ticket_id: string;
  status: string;
  assigned_to: string | null;
  notes: string | null;
  resolution_summary: string | null;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
  ticket: {
    id: string;
    ticket_number: string;
    subject: string;
    sender_name: string | null;
    rating: number | null;
    rating_comment: string | null;
    rated_at: string | null;
    assigned_to: string | null;
  };
  assigned_profile?: {
    full_name: string | null;
  };
}

interface StaffMember {
  id: string;
  full_name: string | null;
}

export const RatingFollowupManager = () => {
  const { t } = useSuperadminT();
  const { i18n } = useTranslation();
  const dateLocale = dateLocales[i18n.language] || nb;
  const queryClient = useQueryClient();
  const [selectedFollowup, setSelectedFollowup] = useState<RatingFollowup | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editStatus, setEditStatus] = useState("");
  const [editAssignedTo, setEditAssignedTo] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [editResolution, setEditResolution] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
    pending: { label: t("ratings.status_pending"), color: "bg-yellow-500", icon: <Clock className="h-3 w-3" /> },
    in_progress: { label: t("ratings.status_in_progress"), color: "bg-blue-500", icon: <User className="h-3 w-3" /> },
    resolved: { label: t("ratings.status_resolved"), color: "bg-green-500", icon: <CheckCircle className="h-3 w-3" /> },
    dismissed: { label: t("ratings.status_dismissed"), color: "bg-gray-500", icon: <AlertTriangle className="h-3 w-3" /> },
  };

  // Fetch bad ratings that need follow-up
  const { data: badRatings, isLoading: ratingsLoading } = useQuery({
    queryKey: ["bad-ratings-for-followup"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("support_tickets")
        .select(`
          id,
          ticket_number,
          subject,
          sender_name,
          rating,
          rating_comment,
          rated_at,
          assigned_to
        `)
        .in("rating", [1, 2])
        .order("rated_at", { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  // Fetch existing follow-ups
  const { data: followups, isLoading: followupsLoading } = useQuery({
    queryKey: ["rating-followups"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("rating_followups")
        .select(`*`)
        .order("created_at", { ascending: false });

      if (error) throw error;
      
      // Fetch assigned profiles separately
      const followupsWithProfiles = await Promise.all(
        (data || []).map(async (f) => {
          let assignedProfile = null;
          if (f.assigned_to) {
            const { data: profile } = await supabase
              .from("profiles")
              .select("full_name")
              .eq("id", f.assigned_to)
              .single();
            assignedProfile = profile;
          }
          return { ...f, assigned_profile: assignedProfile };
        })
      );
      
      return followupsWithProfiles;
    },
  });

  // Fetch staff members for assignment
  const { data: staffMembers } = useQuery({
    queryKey: ["staff-for-followup"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name")
        .not("full_name", "is", null)
        .order("full_name");

      if (error) throw error;
      return data as StaffMember[];
    },
  });

  // Create follow-up mutation
  const createFollowupMutation = useMutation({
    mutationFn: async (ticketId: string) => {
      const { data: profile } = await supabase
        .from("profiles")
        .select("id")
        .eq("user_id", (await supabase.auth.getUser()).data.user?.id)
        .single();

      const { error } = await supabase
        .from("rating_followups")
        .insert({
          ticket_id: ticketId,
          created_by: profile?.id,
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rating-followups"] });
      toast({ title: t("ratings.followup_created"), description: t("ratings.followup_created_desc") });
    },
    onError: (error: Error) => {
      console.error("Error creating follow-up:", error);
      toast({ title: t("common.error"), description: t(getErrorMessage(error, "rating")), variant: "destructive" });
    },
  });

  // Update follow-up mutation
  const updateFollowupMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Record<string, unknown> }) => {
      const { error } = await supabase
        .from("rating_followups")
        .update(updates)
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rating-followups"] });
      queryClient.invalidateQueries({ queryKey: ["superadmin-bad-ratings"] });
      setIsDialogOpen(false);
      toast({ title: t("common.updated"), description: t("ratings.followup_updated") });
    },
    onError: (error: Error) => {
      console.error("Error updating follow-up:", error);
      toast({ title: t("common.error"), description: t(getErrorMessage(error, "rating")), variant: "destructive" });
    },
  });

  const openEditDialog = (followup: RatingFollowup) => {
    setSelectedFollowup(followup);
    setEditStatus(followup.status);
    setEditAssignedTo(followup.assigned_to || "");
    setEditNotes(followup.notes || "");
    setEditResolution(followup.resolution_summary || "");
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (!selectedFollowup) return;

    const updates: Record<string, unknown> = {
      status: editStatus,
      assigned_to: editAssignedTo || null,
      notes: editNotes || null,
      resolution_summary: editResolution || null,
    };

    if (editStatus === "resolved" && selectedFollowup.status !== "resolved") {
      updates.resolved_at = new Date().toISOString();
    }

    updateFollowupMutation.mutate({ id: selectedFollowup.id, updates });
  };

  // Combine bad ratings with follow-up data
  const combinedData = badRatings?.map((ticket) => {
    const followup = followups?.find((f) => f.ticket_id === ticket.id);
    return {
      ticket,
      followup,
    };
  });

  const filteredData = combinedData?.filter((item) => {
    if (statusFilter === "all") return true;
    if (statusFilter === "no_followup") return !item.followup;
    return item.followup?.status === statusFilter;
  });

  const pendingCount = combinedData?.filter((d) => !d.followup || d.followup.status === "pending").length || 0;

  if (ratingsLoading || followupsLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t("ratings.title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              {t("ratings.title")}
              {pendingCount > 0 && (
                <Badge className="bg-red-500 text-white">{pendingCount} {t("ratings.pending_count")}</Badge>
              )}
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {t("ratings.description")}
            </p>
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder={t("ratings.filter_status")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("ratings.filter_all")}</SelectItem>
              <SelectItem value="no_followup">{t("ratings.filter_no_followup")}</SelectItem>
              <SelectItem value="pending">{t("ratings.status_pending")}</SelectItem>
              <SelectItem value="in_progress">{t("ratings.status_in_progress")}</SelectItem>
              <SelectItem value="resolved">{t("ratings.status_resolved")}</SelectItem>
              <SelectItem value="dismissed">{t("ratings.status_dismissed")}</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {filteredData?.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              {t("ratings.no_bad_ratings")}
            </p>
          ) : (
            <div className="space-y-3">
              {filteredData?.map(({ ticket, followup }) => (
                <div
                  key={ticket.id}
                  className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono text-muted-foreground">
                          {ticket.ticket_number}
                        </span>
                        <div className="flex items-center gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3 w-3 ${
                                i < (ticket.rating || 0)
                                  ? "fill-red-500 text-red-500"
                                  : "text-gray-300"
                              }`}
                            />
                          ))}
                        </div>
                        {followup ? (
                          <Badge className={`${STATUS_CONFIG[followup.status]?.color} text-white text-xs`}>
                            {STATUS_CONFIG[followup.status]?.icon}
                            <span className="ml-1">{STATUS_CONFIG[followup.status]?.label}</span>
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs text-orange-600 border-orange-300">
                            {t("ratings.no_followup")}
                          </Badge>
                        )}
                      </div>
                      <p className="font-medium truncate">{ticket.subject}</p>
                      <p className="text-sm text-muted-foreground">
                        {t("ratings.customer")}: {ticket.sender_name || t("ratings.unknown")}
                      </p>
                      {ticket.rating_comment && (
                        <div className="mt-2 flex items-start gap-2 text-sm text-red-700 bg-red-50 p-2 rounded">
                          <MessageSquare className="h-4 w-4 shrink-0 mt-0.5" />
                          <span className="italic">"{ticket.rating_comment}"</span>
                        </div>
                      )}
                      {followup?.notes && (
                        <div className="mt-2 text-sm text-muted-foreground bg-muted p-2 rounded">
                          <span className="font-medium">{t("ratings.note")}:</span> {followup.notes}
                        </div>
                      )}
                      {followup?.assigned_profile?.full_name && (
                        <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                          <UserPlus className="h-3 w-3" />
                          {t("ratings.assigned_to")}: {followup.assigned_profile.full_name}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className="text-xs text-muted-foreground">
                        {ticket.rated_at && format(new Date(ticket.rated_at), "d. MMM yyyy", { locale: dateLocale })}
                      </span>
                      {followup ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            openEditDialog({
                              ...followup,
                              ticket,
                              assigned_profile: followup.assigned_profile as { full_name: string | null } | undefined,
                            } as RatingFollowup)
                          }
                        >
                          {t("common.edit")}
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => createFollowupMutation.mutate(ticket.id)}
                          disabled={createFollowupMutation.isPending}
                        >
                          {t("ratings.start_followup")}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("ratings.edit_followup")}</DialogTitle>
          </DialogHeader>
          {selectedFollowup && (
            <div className="space-y-4">
              <div className="bg-muted p-3 rounded-lg">
                <p className="text-sm font-medium">{selectedFollowup.ticket.subject}</p>
                <p className="text-xs text-muted-foreground">
                  {selectedFollowup.ticket.ticket_number} • {selectedFollowup.ticket.sender_name}
                </p>
                {selectedFollowup.ticket.rating_comment && (
                  <p className="text-sm text-red-700 mt-2 italic">
                    "{selectedFollowup.ticket.rating_comment}"
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label>{t("common.status")}</Label>
                <Select value={editStatus} onValueChange={setEditStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">{t("ratings.status_pending")}</SelectItem>
                    <SelectItem value="in_progress">{t("ratings.status_in_progress")}</SelectItem>
                    <SelectItem value="resolved">{t("ratings.status_resolved")}</SelectItem>
                    <SelectItem value="dismissed">{t("ratings.status_dismissed")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>{t("ratings.assigned_to")}</Label>
                <Select value={editAssignedTo} onValueChange={setEditAssignedTo}>
                  <SelectTrigger>
                    <SelectValue placeholder={t("ratings.select_person")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">{t("ratings.none")}</SelectItem>
                    {staffMembers?.map((staff) => (
                      <SelectItem key={staff.id} value={staff.id}>
                        {staff.full_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>{t("ratings.internal_notes")}</Label>
                <Textarea
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder={t("ratings.notes_placeholder")}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>{t("ratings.resolution_summary")}</Label>
                <Textarea
                  value={editResolution}
                  onChange={(e) => setEditResolution(e.target.value)}
                  placeholder={t("ratings.resolution_placeholder")}
                  rows={3}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button onClick={handleSave} disabled={updateFollowupMutation.isPending}>
              {t("common.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
