import { useSuperadminT } from "@/hooks/useSuperadminT";
import { PricingPlansManager } from "@/components/superadmin/PricingPlansManager";
import { AddonPackagesManager } from "@/components/superadmin/AddonPackagesManager";

const SuperAdminPricing = () => {
  const { t } = useSuperadminT();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t('pricingPlans.title')}</h1>
        <p className="text-muted-foreground">{t('pricingPlans.subtitle')}</p>
      </div>
      
      {/* Addon Packages Manager */}
      <AddonPackagesManager />
      
      {/* Pricing Plans Manager */}
      <PricingPlansManager />
    </div>
  );
};

export default SuperAdminPricing;
