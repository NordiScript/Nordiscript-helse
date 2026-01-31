import { useUserProfile } from "@/hooks/useUserProfile";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Settings, Building2, Mail, FileText, Save } from "lucide-react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { useAdminRole } from "@/hooks/useAdminRole";
import { useTranslation } from "react-i18next";
import { getErrorMessage } from "@/lib/errorHandler";

const OrgAdminSettings = () => {
  const { t } = useTranslation();
  const { organization, loading: profileLoading } = useUserProfile();
  const { isAdmin, isSuperAdmin } = useAdminRole();
  const queryClient = useQueryClient();
  
  const canManageOrg = isAdmin || isSuperAdmin;

  // Fetch full organization data
  const { data: fullOrganization, isLoading: orgLoading } = useQuery({
    queryKey: ["org-admin-settings", organization?.id],
    queryFn: async () => {
      if (!organization?.id) return null;
      
      const { data, error } = await supabase
        .from("organizations")
        .select("*")
        .eq("id", organization.id)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!organization?.id,
  });

  const [formData, setFormData] = useState({
    name: "",
    invoice_email: "",
    billing_address: "",
    invoice_reference: "",
  });

  useEffect(() => {
    if (fullOrganization) {
      setFormData({
        name: fullOrganization.name || "",
        invoice_email: fullOrganization.invoice_email || "",
        billing_address: fullOrganization.billing_address || "",
        invoice_reference: fullOrganization.invoice_reference || "",
      });
    }
  }, [fullOrganization]);

  const updateOrgMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      if (!organization?.id) throw new Error("No organization");
      
      const { error } = await supabase
        .from("organizations")
        .update({
          invoice_email: data.invoice_email,
          billing_address: data.billing_address,
          invoice_reference: data.invoice_reference,
        })
        .eq("id", organization.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["org-admin-settings", organization?.id] });
      toast.success(t('orgAdmin.settings.settingsSaved'));
    },
    onError: (error: Error) => {
      console.error("Error saving org settings:", error);
      toast.error(t(getErrorMessage(error, "settings")));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateOrgMutation.mutate(formData);
  };

  const isLoading = profileLoading || orgLoading;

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
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Settings className="h-6 w-6 text-primary" />
          {t('orgAdmin.settings.title')}
        </h1>
        <p className="text-muted-foreground mt-1">
          {t('orgAdmin.settings.description')}
        </p>
      </div>

      {/* Organization info - read only */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            {t('orgAdmin.settings.organizationInfo')}
          </CardTitle>
          <CardDescription>
            {t('orgAdmin.settings.basicInfo')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">{t('orgAdmin.settings.organizationName')}</p>
              <p className="font-medium">{fullOrganization?.name}</p>
            </div>
            {fullOrganization?.customer_number && (
              <div>
                <p className="text-muted-foreground">{t('orgAdmin.settings.customerNumber')}</p>
                <p className="font-medium">{fullOrganization.customer_number}</p>
              </div>
            )}
            {fullOrganization?.organization_number && (
              <div>
                <p className="text-muted-foreground">{t('orgAdmin.settings.organizationNumber')}</p>
                <p className="font-medium">{fullOrganization.organization_number}</p>
              </div>
            )}
            {fullOrganization?.status && (
              <div>
                <p className="text-muted-foreground">{t('orgAdmin.settings.status')}</p>
                <p className="font-medium">{fullOrganization.status}</p>
              </div>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-4">
            {t('orgAdmin.settings.contactToChange')}
          </p>
        </CardContent>
      </Card>

      {/* Billing info - editable */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            {t('orgAdmin.settings.invoiceInfo')}
          </CardTitle>
          <CardDescription>
            {t('orgAdmin.settings.invoiceInfoDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="invoice_email">
                  <Mail className="h-4 w-4 inline mr-1" />
                  {t('orgAdmin.settings.invoiceEmail')}
                </Label>
                <Input
                  id="invoice_email"
                  type="email"
                  value={formData.invoice_email}
                  onChange={(e) => setFormData(prev => ({ ...prev, invoice_email: e.target.value }))}
                  placeholder={t('orgAdmin.settings.invoiceEmailPlaceholder')}
                  disabled={!canManageOrg}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="invoice_reference">{t('orgAdmin.settings.invoiceReference')}</Label>
                <Input
                  id="invoice_reference"
                  value={formData.invoice_reference}
                  onChange={(e) => setFormData(prev => ({ ...prev, invoice_reference: e.target.value }))}
                  placeholder={t('orgAdmin.settings.invoiceReferencePlaceholder')}
                  disabled={!canManageOrg}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="billing_address">{t('orgAdmin.settings.billingAddress')}</Label>
              <Textarea
                id="billing_address"
                value={formData.billing_address}
                onChange={(e) => setFormData(prev => ({ ...prev, billing_address: e.target.value }))}
                placeholder={t('orgAdmin.settings.billingAddressPlaceholder')}
                rows={3}
                disabled={!canManageOrg}
              />
            </div>

            {canManageOrg && (
              <Button 
                type="submit" 
                disabled={updateOrgMutation.isPending}
                className="gap-2"
              >
                {updateOrgMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {t('orgAdmin.settings.saveChanges')}
              </Button>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default OrgAdminSettings;