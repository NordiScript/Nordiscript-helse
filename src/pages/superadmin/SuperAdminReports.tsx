import { ReportsModule } from "@/components/superadmin/ReportsModule";
import { useSuperadminT } from "@/hooks/useSuperadminT";

const SuperAdminReports = () => {
  const { t } = useSuperadminT();
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("reports.title")}</h1>
        <p className="text-slate-500">{t("reports.subtitle")}</p>
      </div>
      
      <ReportsModule />
    </div>
  );
};

export default SuperAdminReports;