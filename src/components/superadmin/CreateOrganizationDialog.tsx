import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Loader2, Building2 } from "lucide-react";
import { PersonaSelectionSection } from "./organization/PersonaSelectionSection";
import { usePricingPlansData } from "./organization/usePricingPlansData";
import type { Database } from "@/integrations/supabase/types";

type CustomerStatus = Database["public"]["Enums"]["customer_status"];

interface FormData {
  name: string;
  organization_number: string;
  status: CustomerStatus;
  pricing_plan_id: string;
  invoice_email: string;
  billing_address: string;
  website: string;
  industry_type: string;
  lead_source: string;
  internal_notes: string;
  personas: string[];
  default_persona: string;
}

const defaultFormData: FormData = {
  name: "",
  organization_number: "",
  status: "Aktiv",
  pricing_plan_id: "",
  invoice_email: "",
  billing_address: "",
  website: "",
  industry_type: "",
  lead_source: "",
  internal_notes: "",
  personas: [],
  default_persona: "",
};

interface CreateOrganizationDialogProps {
  trigger?: React.ReactNode;
}

export const CreateOrganizationDialog = ({ trigger }: CreateOrganizationDialogProps) => {
  const { t } = useSuperadminT();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState<FormData>(defaultFormData);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { pricingPlans, plansLoading, groupedPlans, getPersonaLabel, formatPlanName } = usePricingPlansData();

  // Create organization mutation
  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const { data: result, error } = await supabase
        .from("organizations")
        .insert({
          name: data.name,
          organization_number: data.organization_number || null,
          status: data.status,
          pricing_plan_id: data.pricing_plan_id || null,
          invoice_email: data.invoice_email || null,
          billing_address: data.billing_address || null,
          website: data.website || null,
          industry_type: data.industry_type || null,
          lead_source: data.lead_source || null,
          internal_notes: data.internal_notes || null,
          personas: data.personas,
          default_persona: data.default_persona || null,
          mrr_value: data.pricing_plan_id 
            ? pricingPlans?.find(p => p.id === data.pricing_plan_id)?.price || 0 
            : 0,
        })
        .select()
        .single();

      if (error) throw error;
      return result;
    },
    onSuccess: (data) => {
      toast.success(t("organization.created"), {
        description: t("organization.created_desc", { name: data.name, number: data.customer_number }),
      });
      queryClient.invalidateQueries({ queryKey: ["superadmin-organizations"] });
      queryClient.invalidateQueries({ queryKey: ["superadmin-kpis"] });
      setOpen(false);
      setFormData(defaultFormData);
      // Navigate to the new organization
      navigate(`/superadmin/organizations/${data.id}`);
    },
    onError: (error) => {
      toast.error(t("organization.create_error"), {
        description: error.message,
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error(t("organization.name_required"));
      return;
    }
    createMutation.mutate(formData);
  };

  const updateField = (field: keyof FormData, value: string | string[]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const togglePersona = (persona: string) => {
    setFormData(prev => {
      const newPersonas = prev.personas.includes(persona)
        ? prev.personas.filter(p => p !== persona)
        : [...prev.personas, persona];
      
      // If default_persona is removed from personas, clear it
      const newDefaultPersona = newPersonas.includes(prev.default_persona) 
        ? prev.default_persona 
        : "";
      
      return {
        ...prev,
        personas: newPersonas,
        default_persona: newDefaultPersona,
      };
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            {t("organization.new_customer")}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            {t("organization.create_title")}
          </DialogTitle>
          <DialogDescription>
            {t("organization.create_description")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t("organization.name")} *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder={t("organization.name_placeholder")}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="organization_number">{t("organization.org_number")}</Label>
              <Input
                id="organization_number"
                value={formData.organization_number}
                onChange={(e) => updateField("organization_number", e.target.value)}
                placeholder={t("placeholders.orgNumber")}
              />
            </div>
          </div>

          <PersonaSelectionSection
            personas={formData.personas}
            defaultPersona={formData.default_persona}
            onTogglePersona={togglePersona}
            onDefaultPersonaChange={(value) => updateField("default_persona", value)}
          />

          {/* Status and plan */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t("common.status")}</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => updateField("status", value as CustomerStatus)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Aktiv">{t("organization.status_active")}</SelectItem>
                  <SelectItem value="Pauset">{t("organization.status_paused")}</SelectItem>
                  <SelectItem value="Oppsagt">{t("organization.status_cancelled")}</SelectItem>
                  <SelectItem value="Churned">{t("organization.status_churned")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t("organization.pricing_plan")}</Label>
              <Select
                value={formData.pricing_plan_id}
                onValueChange={(value) => updateField("pricing_plan_id", value === "none" ? "" : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={plansLoading ? t("organization.loading_plans") : t("organization.select_plan")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">
                    <span className="text-muted-foreground">{t("organization.no_plan_selected")}</span>
                  </SelectItem>
                  {groupedPlans && Object.entries(groupedPlans).map(([persona, plans]) => (
                    <SelectGroup key={persona}>
                      <SelectLabel className="text-xs uppercase tracking-wider text-muted-foreground">
                        {getPersonaLabel(persona)}
                      </SelectLabel>
                      {plans?.map((plan) => (
                        <SelectItem key={plan.id} value={plan.id}>
                          {formatPlanName(plan)}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Contact info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="invoice_email">{t("organization.invoice_email")}</Label>
              <Input
                id="invoice_email"
                type="email"
                value={formData.invoice_email}
                onChange={(e) => updateField("invoice_email", e.target.value)}
                placeholder={t("organization.invoice_email_placeholder")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="website">{t("organization.website")}</Label>
              <Input
                id="website"
                value={formData.website}
                onChange={(e) => updateField("website", e.target.value)}
                placeholder="https://www.firma.no"
              />
            </div>
          </div>

          {/* Address */}
          <div className="space-y-2">
            <Label htmlFor="billing_address">{t("organization.billing_address")}</Label>
            <Textarea
              id="billing_address"
              value={formData.billing_address}
              onChange={(e) => updateField("billing_address", e.target.value)}
              placeholder={t("organization.address_placeholder")}
              rows={2}
            />
          </div>

          {/* Additional info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="industry_type">{t("organization.industry")}</Label>
              <Input
                id="industry_type"
                value={formData.industry_type}
                onChange={(e) => updateField("industry_type", e.target.value)}
                placeholder={t("organization.industry_placeholder")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lead_source">{t("organization.lead_source")}</Label>
              <Select
                value={formData.lead_source}
                onValueChange={(value) => updateField("lead_source", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("organization.lead_source_placeholder")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Nettside">{t("organization.source_website")}</SelectItem>
                  <SelectItem value="Anbefaling">{t("organization.source_referral")}</SelectItem>
                  <SelectItem value="LinkedIn">{t("organization.source_linkedin")}</SelectItem>
                  <SelectItem value="Google">{t("organization.source_google")}</SelectItem>
                  <SelectItem value="Messe">{t("organization.source_fair")}</SelectItem>
                  <SelectItem value="Annet">{t("organization.source_other")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="internal_notes">{t("organization.internal_notes")}</Label>
            <Textarea
              id="internal_notes"
              value={formData.internal_notes}
              onChange={(e) => updateField("internal_notes", e.target.value)}
              placeholder={t("organization.notes_placeholder")}
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={createMutation.isPending}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  {t("organization.creating")}
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-2" />
                  {t("organization.create_button")}
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
