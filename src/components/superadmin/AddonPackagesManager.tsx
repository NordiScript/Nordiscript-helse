import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Pencil, Trash2, Package } from "lucide-react";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/formatUtils";
import { getErrorMessage } from "@/lib/errorHandler";

interface AddonPackage {
  id: string;
  name: string;
  description: string | null;
  base_price: number;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

interface AddonPersonaPricing {
  id: string;
  addon_package_id: string;
  persona: string;
  price: number;
  is_active: boolean;
}

interface AddonFormData {
  name: string;
  description: string;
  base_price: number;
  is_active: boolean;
  sort_order: number;
  persona: string | null;
}

const PERSONAS = ["helse", "student", "field", "business"] as const;

const defaultFormData: AddonFormData = {
  name: "",
  description: "",
  base_price: 0,
  is_active: true,
  sort_order: 0,
  persona: null,
};

export const AddonPackagesManager = () => {
  const { t, i18n } = useSuperadminT();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAddon, setEditingAddon] = useState<AddonPackage | null>(null);
  const [formData, setFormData] = useState<AddonFormData>(defaultFormData);

  // Fetch addon packages
  const { data: addons, isLoading } = useQuery({
    queryKey: ["addon-packages-admin"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("addon_packages")
        .select("*")
        .order("sort_order");

      if (error) throw error;
      return data as AddonPackage[];
    },
  });

  // Fetch persona pricing for all addons
  const { data: personaPricing } = useQuery({
    queryKey: ["addon-persona-pricing-admin"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("addon_package_persona_pricing")
        .select("*");

      if (error) throw error;
      return data as AddonPersonaPricing[];
    },
  });

  // Create addon mutation
  const createMutation = useMutation({
    mutationFn: async (data: AddonFormData) => {
      // Create the addon
      const { data: addon, error } = await supabase
        .from("addon_packages")
        .insert({
          name: data.name,
          description: data.description || null,
          base_price: data.base_price,
          is_active: data.is_active,
          sort_order: data.sort_order,
        })
        .select()
        .single();

      if (error) throw error;

      // Create persona pricing entry if persona is selected
      if (data.persona) {
        const { error: pricingError } = await supabase
          .from("addon_package_persona_pricing")
          .insert({
            addon_package_id: addon.id,
            persona: data.persona,
            price: data.base_price,
            is_active: true,
          });

        if (pricingError) throw pricingError;
      }

      return addon;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addon-packages-admin"] });
      queryClient.invalidateQueries({ queryKey: ["addon-persona-pricing-admin"] });
      toast.success(t('addonPackages.packageCreated'));
      closeDialog();
    },
    onError: (error: Error) => {
      console.error("Error creating addon package:", error);
      toast.error(t(getErrorMessage(error, "addon")));
    },
  });

  // Update addon mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: AddonFormData }) => {
      // Update the addon
      const { error } = await supabase
        .from("addon_packages")
        .update({
          name: data.name,
          description: data.description || null,
          base_price: data.base_price,
          is_active: data.is_active,
          sort_order: data.sort_order,
        })
        .eq("id", id);

      if (error) throw error;

      // Delete existing persona pricing and recreate
      await supabase
        .from("addon_package_persona_pricing")
        .delete()
        .eq("addon_package_id", id);

      // Create new persona pricing entry if persona is selected
      if (data.persona) {
        const { error: pricingError } = await supabase
          .from("addon_package_persona_pricing")
          .insert({
            addon_package_id: id,
            persona: data.persona,
            price: data.base_price,
            is_active: true,
          });

        if (pricingError) throw pricingError;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addon-packages-admin"] });
      queryClient.invalidateQueries({ queryKey: ["addon-persona-pricing-admin"] });
      toast.success(t('addonPackages.packageUpdated'));
      closeDialog();
    },
    onError: (error: Error) => {
      console.error("Error updating addon package:", error);
      toast.error(t(getErrorMessage(error, "addon")));
    },
  });

  // Delete addon mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("addon_packages")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addon-packages-admin"] });
      queryClient.invalidateQueries({ queryKey: ["addon-persona-pricing-admin"] });
      toast.success(t('addonPackages.packageDeleted'));
    },
    onError: (error: Error) => {
      console.error("Error deleting addon package:", error);
      toast.error(t(getErrorMessage(error, "addon")));
    },
  });

  const openCreateDialog = () => {
    setEditingAddon(null);
    setFormData(defaultFormData);
    setIsDialogOpen(true);
  };

  const openEditDialog = (addon: AddonPackage) => {
    setEditingAddon(addon);

    // Get persona for this addon
    const addonPersona = personaPricing?.find(
      (p) => p.addon_package_id === addon.id && p.is_active
    );

    setFormData({
      name: addon.name,
      description: addon.description || "",
      base_price: addon.base_price,
      is_active: addon.is_active,
      sort_order: addon.sort_order,
      persona: addonPersona?.persona || null,
    });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingAddon(null);
    setFormData(defaultFormData);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingAddon) {
      updateMutation.mutate({ id: editingAddon.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (addon: AddonPackage) => {
    if (confirm(t('addonPackages.confirmDelete', { name: addon.name }))) {
      deleteMutation.mutate(addon.id);
    }
  };

  // Get the primary persona for an addon (first active one)
  const getAddonPersona = (addonId: string): string | null => {
    const activePersona = personaPricing?.find((p) => p.addon_package_id === addonId && p.is_active);
    return activePersona?.persona || null;
  };

  if (isLoading) {
    return (
      <Card className="rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft">
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Package className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg">{t('addonPackages.title')}</CardTitle>
            <CardDescription>{t('addonPackages.subtitle')}</CardDescription>
          </div>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateDialog} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              {t('addonPackages.newPackage')}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <DialogHeader>
              <DialogTitle>
                {editingAddon ? t('addonPackages.editPackage') : t('addonPackages.newPackage')}
              </DialogTitle>
              <DialogDescription>
                {editingAddon
                  ? t('addonPackages.updatePackage')
                  : t('addonPackages.createPackage')}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 py-4 overflow-y-auto flex-1">
              {/* Basic info */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">{t('addonPackages.name')}</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={t('addonPackages.namePlaceholder')}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">{t('addonPackages.description')}</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder={t('addonPackages.descriptionPlaceholder')}
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="base_price">{t('addonPackages.basePrice')}</Label>
                    <Input
                      id="base_price"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.base_price}
                      onChange={(e) => setFormData({ ...formData, base_price: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="sort_order">{t('addonPackages.sortOrder')}</Label>
                    <Input
                      id="sort_order"
                      type="number"
                      value={formData.sort_order}
                      onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="is_active">{t('addonPackages.isActive')}</Label>
                  <Switch
                    id="is_active"
                    checked={formData.is_active}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                  />
                </div>
              </div>

              {/* Persona selection */}
              <div className="space-y-2 border-t pt-4">
                <Label>{t('addonPackages.persona')}</Label>
                <p className="text-xs text-muted-foreground">
                  {t('addonPackages.personaHelp')}
                </p>
                <Select
                  value={formData.persona || "none"}
                  onValueChange={(value) => setFormData({ ...formData, persona: value === "none" ? null : value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('addonPackages.selectPersona')} />
                  </SelectTrigger>
                  <SelectContent position="item-aligned" sideOffset={4}>
                    <SelectItem value="none">{t('addonPackages.noPersona')}</SelectItem>
                    {PERSONAS.map((persona) => (
                      <SelectItem key={persona} value={persona}>
                        {t(`addonPackages.personas.${persona}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={closeDialog}>
                  {t('common.cancel')}
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {(createMutation.isPending || updateMutation.isPending) && (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  )}
                  {editingAddon ? t('common.save') : t('common.add')}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>

      <CardContent>
        {addons && addons.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('addonPackages.name')}</TableHead>
                <TableHead>{t('addonPackages.basePrice')}</TableHead>
                <TableHead>{t('addonPackages.persona')}</TableHead>
                <TableHead>{t('addonPackages.status')}</TableHead>
                <TableHead className="text-right">{t('addonPackages.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {addons.map((addon) => (
                <TableRow key={addon.id} className={!addon.is_active ? "opacity-50" : ""}>
                  <TableCell>
                    <div>
                      <span className="font-medium">{addon.name}</span>
                      {addon.description && (
                        <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                          {addon.description}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{formatCurrency(addon.base_price, i18n.language)}</TableCell>
                  <TableCell>
                    {getAddonPersona(addon.id) ? (
                      <Badge variant="outline" className="text-xs">
                        {t(`addonPackages.personas.${getAddonPersona(addon.id)}`)}
                      </Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        {t('addonPackages.noPersona')}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={addon.is_active ? "default" : "secondary"}>
                      {addon.is_active ? t('addonPackages.active') : t('addonPackages.inactive')}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(addon)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(addon)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>{t('addonPackages.noPackages')}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
