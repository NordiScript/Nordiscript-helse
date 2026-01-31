import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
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
import { Loader2 } from "lucide-react";
import type { PricingPlan, PlanFormData } from "@/hooks/superadmin/usePricingPlans";
import { getPersonas } from "@/hooks/superadmin/usePricingPlans";

interface PricingPlanFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingPlan: PricingPlan | null;
  formData: PlanFormData;
  setFormData: React.Dispatch<React.SetStateAction<PlanFormData>>;
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting: boolean;
  t: (key: string) => string;
}

export function PricingPlanForm({
  open,
  onOpenChange,
  editingPlan,
  formData,
  setFormData,
  onSubmit,
  isSubmitting,
  t,
}: PricingPlanFormProps) {
  const [featureInput, setFeatureInput] = useState("");
  const PERSONAS = getPersonas(t);

  const addFeature = () => {
    if (featureInput.trim()) {
      setFormData((prev) => ({
        ...prev,
        features: [...prev.features, featureInput.trim()],
      }));
      setFeatureInput("");
    }
  };

  const removeFeature = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingPlan ? t("pricingPlans.editPlan") : t("pricingPlans.createPlan")}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t("pricingPlans.form.internalName")} *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                placeholder={t("pricingPlans.form.placeholders.internalName")}
              />
              <p className="text-xs text-muted-foreground">
                {t("pricingPlans.form.internalNameHelp")}
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="display_name">{t("pricingPlans.form.displayName")} *</Label>
              <Input
                id="display_name"
                value={formData.display_name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, display_name: e.target.value }))
                }
                placeholder={t("pricingPlans.form.placeholders.displayName")}
              />
              <p className="text-xs text-muted-foreground">
                {t("pricingPlans.form.displayNameHelp")}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">{t("pricingPlans.form.price")}</Label>
              <Input
                id="price"
                type="number"
                min="0"
                value={formData.price}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    price: parseFloat(e.target.value) || 0,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sort_order">{t("pricingPlans.form.sortOrder")}</Label>
              <Input
                id="sort_order"
                type="number"
                value={formData.sort_order}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    sort_order: parseInt(e.target.value) || 0,
                  }))
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="interval">{t("pricingPlans.form.interval")}</Label>
            <Select
              value={formData.interval}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, interval: value }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="month">{t("pricingPlans.form.intervalMonthly")}</SelectItem>
                <SelectItem value="year">{t("pricingPlans.form.intervalYearly")}</SelectItem>
                <SelectItem value="one_time">{t("pricingPlans.form.intervalOneTime")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="persona">{t("pricingPlans.form.persona")}</Label>
            <Select
              value={formData.persona}
              onValueChange={(value) => {
                const isStudent = value === "student";
                setFormData((prev) => ({
                  ...prev,
                  persona: value,
                  price_includes_vat: isStudent ? true : prev.price_includes_vat,
                }));
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("pricingPlans.form.selectPersona")} />
              </SelectTrigger>
              <SelectContent>
                {PERSONAS.map((p) => (
                  <SelectItem key={p.value} value={p.value || "none"}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">{t("pricingPlans.form.personaHelp")}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">{t("common.description")}</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              rows={2}
            />
          </div>

          {/* Features */}
          <div className="space-y-2">
            <Label>{t("pricingPlans.form.features")}</Label>
            <div className="flex gap-2">
              <Input
                value={featureInput}
                onChange={(e) => setFeatureInput(e.target.value)}
                placeholder={t("pricingPlans.form.addFeature")}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addFeature();
                  }
                }}
              />
              <Button type="button" variant="secondary" onClick={addFeature}>
                {t("common.add")}
              </Button>
            </div>
            {formData.features.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.features.map((feature, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground"
                    onClick={() => removeFeature(index)}
                  >
                    {feature} ×
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cta_text">{t("pricingPlans.form.buttonText")}</Label>
              <Input
                id="cta_text"
                value={formData.cta_text}
                onChange={(e) => setFormData((prev) => ({ ...prev, cta_text: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cta_link">{t("pricingPlans.form.buttonLink")}</Label>
              <Input
                id="cta_link"
                value={formData.cta_link}
                onChange={(e) => setFormData((prev) => ({ ...prev, cta_link: e.target.value }))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="stripe_price_id">{t("pricingPlans.form.stripeId")}</Label>
            <Input
              id="stripe_price_id"
              value={formData.stripe_price_id}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, stripe_price_id: e.target.value }))
              }
              placeholder={t("pricingPlans.form.placeholders.stripePriceId")}
            />
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-4 border-t">
            <div className="flex items-center gap-3">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({ ...prev, is_active: checked }))
                }
              />
              <Label htmlFor="is_active" className="cursor-pointer">
                {t("pricingPlans.form.isActive")}
              </Label>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                id="is_popular"
                checked={formData.is_popular}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({ ...prev, is_popular: checked }))
                }
              />
              <Label htmlFor="is_popular" className="cursor-pointer">
                {t("pricingPlans.form.isPopular")}
              </Label>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                id="price_includes_vat"
                checked={formData.price_includes_vat}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({ ...prev, price_includes_vat: checked }))
                }
              />
              <Label htmlFor="price_includes_vat" className="cursor-pointer">
                {t("pricingPlans.form.priceIncludesVat")}
              </Label>
            </div>
          </div>

          {formData.price_includes_vat && (
            <p className="text-xs text-muted-foreground bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
              💡 {t("pricingPlans.form.vatIncludedHelp")}
            </p>
          )}
          {!formData.price_includes_vat && formData.price > 0 && (
            <p className="text-xs text-muted-foreground bg-blue-500/10 border border-blue-500/20 rounded-lg px-3 py-2">
              💼 {t("pricingPlans.form.vatExcludedHelp")}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingPlan ? t("common.save") : t("common.add")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
