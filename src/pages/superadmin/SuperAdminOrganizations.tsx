import { useSuperadminT } from "@/hooks/useSuperadminT";
import CustomerSearchList from "@/components/superadmin/CustomerSearchList";
import { CreateOrganizationDialog } from "@/components/superadmin/CreateOrganizationDialog";

const SuperAdminOrganizations = () => {
  const { t } = useSuperadminT();
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('organizations.title')}</h1>
          <p className="text-muted-foreground">{t('organizations.subtitle')}</p>
        </div>
        <CreateOrganizationDialog />
      </div>
      
      <CustomerSearchList />
    </div>
  );
};

export default SuperAdminOrganizations;
