import { useState } from "react";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Plus, Loader2 } from "lucide-react";
import { PlanConnectionsDialog } from "./PlanConnectionsDialog";
import { PricingPlanForm, PricingPlansTable, PricingPlansFilter } from "./pricing";
import {
  usePricingPlans,
  makeDefaultFormData,
  type PricingPlan,
  type PlanFormData,
} from "@/hooks/superadmin/usePricingPlans";

export const PricingPlansManager = () => {
  const { t, i18n } = useSuperadminT();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<PricingPlan | null>(null);
  const [formData, setFormData] = useState<PlanFormData>(() => makeDefaultFormData(t));
  const [personaFilter, setPersonaFilter] = useState<string>("all");
  const [connectionsDialogPlan, setConnectionsDialogPlan] = useState<PricingPlan | null>(null);

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingPlan(null);
    setFormData(makeDefaultFormData(t));
  };

  const {
    plans,
    isLoading,
    createMutation,
    updateMutation,
    deleteMutation,
    deactivateMutation,
    reactivateMutation,
  } = usePricingPlans({ t, onSuccess: closeDialog });

  const openCreateDialog = () => {
    setEditingPlan(null);
    setFormData({
      ...makeDefaultFormData(t),
      sort_order: (plans?.length || 0) * 10,
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (plan: PricingPlan) => {
    setEditingPlan(plan);
    setFormData({
      name: plan.name,
      display_name: plan.display_name || plan.name,
      description: plan.description || "",
      price: plan.price,
      interval: plan.interval,
      features: Array.isArray(plan.features) ? plan.features : [],
      cta_text: plan.cta_text || t("pricingPlans.defaults.ctaText"),
      cta_link: plan.cta_link || t("pricingPlans.defaults.ctaLink"),
      is_popular: plan.is_popular,
      is_active: plan.is_active,
      sort_order: plan.sort_order,
      stripe_price_id: plan.stripe_price_id || "",
      persona: plan.persona || "",
      price_includes_vat: plan.price_includes_vat,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error(t("pricingPlans.nameRequired"));
      return;
    }

    if (editingPlan) {
      updateMutation.mutate({ id: editingPlan.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDeactivate = (plan: PricingPlan) => {
    if (
      confirm(
        `${t("pricingPlans.confirmDeactivateMessage", { name: plan.display_name || plan.name })} ${t("pricingPlans.historicalDataPreserved")}`
      )
    ) {
      deactivateMutation.mutate(plan.id);
    }
  };

  const handleReactivate = (plan: PricingPlan) => {
    reactivateMutation.mutate(plan.id);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">{t("pricingPlans.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("pricingPlans.subtitle")}</p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4 mr-2" />
          {t("pricingPlans.newPlan")}
        </Button>
      </div>

      {/* Filter */}
      <PricingPlansFilter
        personaFilter={personaFilter}
        onFilterChange={setPersonaFilter}
        t={t}
      />

      {/* Table */}
      <PricingPlansTable
        plans={plans || []}
        personaFilter={personaFilter}
        onEdit={openEditDialog}
        onDeactivate={handleDeactivate}
        onReactivate={handleReactivate}
        onShowConnections={setConnectionsDialogPlan}
        deactivatePending={deactivateMutation.isPending}
        reactivatePending={reactivateMutation.isPending}
        t={t}
        language={i18n.language}
      />

      {/* Form Dialog */}
      <PricingPlanForm
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        editingPlan={editingPlan}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleSubmit}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        t={t}
      />

      {/* Connections Dialog */}
      {connectionsDialogPlan && (
        <PlanConnectionsDialog
          planId={connectionsDialogPlan.id}
          planName={connectionsDialogPlan.name}
          open={!!connectionsDialogPlan}
          onOpenChange={(open) => !open && setConnectionsDialogPlan(null)}
          onConfirmDelete={() => {
            deleteMutation.mutate(connectionsDialogPlan.id);
            setConnectionsDialogPlan(null);
          }}
        />
      )}
    </div>
  );
};
