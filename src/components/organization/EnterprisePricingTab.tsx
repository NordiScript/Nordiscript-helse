import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Briefcase,
  Plus,
  Edit,
  Trash2,
  Loader2,
  Calendar,
  Check,
  X,
} from "lucide-react";
import { format } from "date-fns";
import { nb, enUS } from "date-fns/locale";

interface EnterprisePricing {
  id: string;
  organization_id: string;
  name: string;
  description: string | null;
  setup_fee: number;
  monthly_price: number;
  start_date: string;
  end_date: string | null;
  is_active: boolean;
  billing_interval: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

interface EnterprisePricingTabProps {
  organizationId: string;
  hasAdminAccess: boolean;
}

interface FormData {
  name: string;
  description: string;
  setup_fee: string;
  monthly_price: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  billing_interval: string;
  notes: string;
}

export function EnterprisePricingTab({ organizationId, hasAdminAccess }: EnterprisePricingTabProps) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const defaultFormData: FormData = {
    name: t('enterprisePricing.agreementNamePlaceholder').split(',')[0] || "Enterprise Agreement",
    description: "",
    setup_fee: "0",
    monthly_price: "0",
    start_date: new Date().toISOString().split("T")[0],
    end_date: "",
    is_active: true,
    billing_interval: "month",
    notes: "",
  };
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPricing, setEditingPricing] = useState<EnterprisePricing | null>(null);
  const [formData, setFormData] = useState<FormData>(defaultFormData);

  const getDateLocale = () => {
    return i18n.language === 'en' ? enUS : nb;
  };

  // Fetch enterprise pricing for this organization
  const { data: enterprisePricing, isLoading } = useQuery({
    queryKey: ["enterprise-pricing", organizationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("enterprise_pricing")
        .select("*")
        .eq("organization_id", organizationId)
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data as EnterprisePricing[];
    },
    enabled: !!organizationId,
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const { error } = await supabase.from("enterprise_pricing").insert({
        organization_id: organizationId,
        name: data.name,
        description: data.description || null,
        setup_fee: parseFloat(data.setup_fee) || 0,
        monthly_price: parseFloat(data.monthly_price) || 0,
        start_date: data.start_date,
        end_date: data.end_date || null,
        is_active: data.is_active,
        billing_interval: data.billing_interval,
        notes: data.notes || null,
        created_by: user?.id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enterprise-pricing", organizationId] });
      toast({ title: t('enterprisePricing.created'), description: t('enterprisePricing.createdDesc') });
      closeDialog();
    },
    onError: () => {
      toast({ title: t('enterprisePricing.error'), description: t('enterprisePricing.couldNotCreate'), variant: "destructive" });
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: FormData }) => {
      const { error } = await supabase
        .from("enterprise_pricing")
        .update({
          name: data.name,
          description: data.description || null,
          setup_fee: parseFloat(data.setup_fee) || 0,
          monthly_price: parseFloat(data.monthly_price) || 0,
          start_date: data.start_date,
          end_date: data.end_date || null,
          is_active: data.is_active,
          billing_interval: data.billing_interval,
          notes: data.notes || null,
        })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enterprise-pricing", organizationId] });
      toast({ title: t('enterprisePricing.updated'), description: t('enterprisePricing.updatedDesc') });
      closeDialog();
    },
    onError: () => {
      toast({ title: t('enterprisePricing.error'), description: t('enterprisePricing.couldNotUpdate'), variant: "destructive" });
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("enterprise_pricing").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enterprise-pricing", organizationId] });
      toast({ title: t('enterprisePricing.deleted'), description: t('enterprisePricing.deletedDesc') });
    },
    onError: () => {
      toast({ title: t('enterprisePricing.error'), description: t('enterprisePricing.couldNotDelete'), variant: "destructive" });
    },
  });

  const openCreateDialog = () => {
    setEditingPricing(null);
    setFormData(defaultFormData);
    setIsDialogOpen(true);
  };

  const openEditDialog = (pricing: EnterprisePricing) => {
    setEditingPricing(pricing);
    setFormData({
      name: pricing.name,
      description: pricing.description || "",
      setup_fee: pricing.setup_fee.toString(),
      monthly_price: pricing.monthly_price.toString(),
      start_date: pricing.start_date,
      end_date: pricing.end_date || "",
      is_active: pricing.is_active,
      billing_interval: pricing.billing_interval,
      notes: pricing.notes || "",
    });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingPricing(null);
    setFormData(defaultFormData);
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      toast({ title: t('enterprisePricing.missingName'), description: t('enterprisePricing.nameRequired'), variant: "destructive" });
      return;
    }

    if (editingPricing) {
      updateMutation.mutate({ id: editingPricing.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm(t('enterprisePricing.confirmDelete'))) {
      deleteMutation.mutate(id);
    }
  };

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString(i18n.language === 'en' ? 'en-US' : 'nb-NO', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + (i18n.language === 'en' ? ' NOK' : ' kr');
  };

  const formatInterval = (interval: string) => {
    switch (interval) {
      case "month": return t('enterprisePricing.monthly');
      case "quarter": return t('enterprisePricing.quarterly');
      case "year": return t('enterprisePricing.yearly');
      default: return interval;
    }
  };

  const getIntervalSuffix = (interval: string) => {
    switch (interval) {
      case "month": return i18n.language === 'en' ? '/mo' : '/mnd';
      case "quarter": return i18n.language === 'en' ? '/qtr' : '/kvartal';
      case "year": return i18n.language === 'en' ? '/yr' : '/år';
      default: return '';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl bg-card border border-border/50 shadow-soft p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold text-foreground">{t('enterprisePricing.title')}</h2>
            <p className="text-sm text-muted-foreground">
              {t('enterprisePricing.description')}
            </p>
          </div>
          {hasAdminAccess && (
            <Button onClick={openCreateDialog} className="gap-2">
              <Plus className="h-4 w-4" />
              {t('enterprisePricing.newAgreement')}
            </Button>
          )}
        </div>

        {/* Pricing list */}
        {enterprisePricing && enterprisePricing.length > 0 ? (
          <div className="space-y-4">
            {enterprisePricing.map((pricing) => (
              <div
                key={pricing.id}
                className={`rounded-xl border p-4 transition-all ${
                  pricing.is_active
                    ? "border-primary/30 bg-primary/5"
                    : "border-border/50 bg-muted/30 opacity-60"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      pricing.is_active ? "bg-primary/10" : "bg-muted"
                    }`}>
                      <Briefcase className={`h-5 w-5 ${pricing.is_active ? "text-primary" : "text-muted-foreground"}`} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-foreground">{pricing.name}</h3>
                        {pricing.is_active ? (
                          <span className="px-2 py-0.5 text-xs font-medium bg-green-500/10 text-green-600 rounded-full flex items-center gap-1">
                            <Check className="h-3 w-3" />
                            {t('enterprisePricing.active')}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 text-xs font-medium bg-muted text-muted-foreground rounded-full flex items-center gap-1">
                            <X className="h-3 w-3" />
                            {t('enterprisePricing.inactive')}
                          </span>
                        )}
                      </div>
                      {pricing.description && (
                        <p className="text-sm text-muted-foreground mt-1">{pricing.description}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-4 mt-3 text-sm">
                        <div className="flex items-center gap-1.5 text-foreground">
                          <span className="font-medium">{formatCurrency(pricing.setup_fee)}</span>
                          <span className="text-muted-foreground">{t('enterprisePricing.setup')}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-foreground">
                          <span className="font-medium">{formatCurrency(pricing.monthly_price)}</span>
                          <span className="text-muted-foreground">{getIntervalSuffix(pricing.billing_interval)} {t('enterprisePricing.perMonthExVat')}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          {format(new Date(pricing.start_date), "d. MMM yyyy", { locale: getDateLocale() })}
                          {pricing.end_date && (
                            <> – {format(new Date(pricing.end_date), "d. MMM yyyy", { locale: getDateLocale() })}</>
                          )}
                        </div>
                      </div>
                      {pricing.notes && (
                        <p className="text-xs text-muted-foreground mt-2 italic">{pricing.notes}</p>
                      )}
                    </div>
                  </div>
                  {hasAdminAccess && (
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(pricing)}
                        className="h-8 w-8"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(pricing.id)}
                        disabled={deleteMutation.isPending}
                        className="h-8 w-8 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 border border-dashed border-border/50 rounded-xl">
            <Briefcase className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">{t('enterprisePricing.noAgreements')}</h3>
            <p className="text-muted-foreground mb-4">
              {t('enterprisePricing.noAgreementsDesc')}
            </p>
            {hasAdminAccess && (
              <Button onClick={openCreateDialog} variant="outline" className="gap-2">
                <Plus className="h-4 w-4" />
                {t('enterprisePricing.createFirst')}
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingPricing ? t('enterprisePricing.editAgreement') : t('enterprisePricing.newAgreementTitle')}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="pricing-name">{t('enterprisePricing.agreementName')} *</Label>
              <Input
                id="pricing-name"
                placeholder={t('enterprisePricing.agreementNamePlaceholder')}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pricing-description">{t('enterprisePricing.descriptionLabel')}</Label>
              <Textarea
                id="pricing-description"
                placeholder={t('enterprisePricing.descriptionPlaceholder')}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="pricing-setup">{t('enterprisePricing.setupFee')}</Label>
                <Input
                  id="pricing-setup"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0"
                  value={formData.setup_fee}
                  onChange={(e) => setFormData({ ...formData, setup_fee: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pricing-monthly">{t('enterprisePricing.monthlyPrice')}</Label>
                <Input
                  id="pricing-monthly"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0"
                  value={formData.monthly_price}
                  onChange={(e) => setFormData({ ...formData, monthly_price: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pricing-interval">{t('enterprisePricing.billingInterval')}</Label>
              <Select
                value={formData.billing_interval}
                onValueChange={(value) => setFormData({ ...formData, billing_interval: value })}
              >
                <SelectTrigger id="pricing-interval">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="month">{t('enterprisePricing.monthly')}</SelectItem>
                  <SelectItem value="quarter">{t('enterprisePricing.quarterly')}</SelectItem>
                  <SelectItem value="year">{t('enterprisePricing.yearly')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="pricing-start">{t('enterprisePricing.startDate')}</Label>
                <Input
                  id="pricing-start"
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pricing-end">{t('enterprisePricing.endDate')}</Label>
                <Input
                  id="pricing-end"
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pricing-notes">{t('enterprisePricing.internalNotes')}</Label>
              <Textarea
                id="pricing-notes"
                placeholder={t('enterprisePricing.internalNotesPlaceholder')}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div>
                <Label htmlFor="pricing-active" className="font-medium">{t('enterprisePricing.activeAgreement')}</Label>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {t('enterprisePricing.activeDesc')}
                </p>
              </div>
              <Switch
                id="pricing-active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>
              {t('common.cancel')}
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {(createMutation.isPending || updateMutation.isPending) && (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              )}
              {t('common.save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
