import React from "react";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RatingFollowupManager } from "../RatingFollowupManager";
import { useReportsData } from "./useReportsData";
import { ReportsDateFilter } from "./ReportsDateFilter";
import { ReportsKPICards } from "./ReportsKPICards";
import { RevenueTab } from "./RevenueTab";
import { CustomersTab } from "./CustomersTab";
import { ActivityTab } from "./ActivityTab";
import { ChurnTab } from "./ChurnTab";
import { SatisfactionTab } from "./SatisfactionTab";
import { AddonsTab } from "./AddonsTab";

export const ReportsModule = () => {
  const { t } = useSuperadminT();
  const data = useReportsData();

  return (
    <div className="space-y-6">
      <ReportsDateFilter dateRange={data.dateRange} setDateRange={data.setDateRange} />
      <ReportsKPICards organizations={data.organizations} filteredSessions={data.filteredSessions} />

      <Tabs defaultValue="revenue" className="space-y-4">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="revenue">{t("reports.tabs.revenue")}</TabsTrigger>
          <TabsTrigger value="customers">{t("reports.tabs.customers")}</TabsTrigger>
          <TabsTrigger value="activity">{t("reports.tabs.activity")}</TabsTrigger>
          <TabsTrigger value="satisfaction">{t("reports.tabs.satisfaction")}</TabsTrigger>
          <TabsTrigger value="followup">{t("reports.tabs.followup")}</TabsTrigger>
          <TabsTrigger value="churn">{t("reports.tabs.churn")}</TabsTrigger>
          <TabsTrigger value="addons">{t("reports.tabs.addons")}</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue">
          <RevenueTab organizations={data.organizations} filteredOrganizations={data.filteredOrganizations} dateRange={data.dateRange} />
        </TabsContent>
        <TabsContent value="customers">
          <CustomersTab organizations={data.organizations} />
        </TabsContent>
        <TabsContent value="activity">
          <ActivityTab sessions={data.sessions} filteredSessions={data.filteredSessions} profiles={data.profiles} />
        </TabsContent>
        <TabsContent value="satisfaction">
          <SatisfactionTab dateRange={data.dateRange} />
        </TabsContent>
        <TabsContent value="followup">
          <RatingFollowupManager />
        </TabsContent>
        <TabsContent value="churn">
          <ChurnTab filteredChurnedOrgs={data.filteredChurnedOrgs} />
        </TabsContent>
        <TabsContent value="addons">
          <AddonsTab dateRange={data.dateRange} />
        </TabsContent>
      </Tabs>
    </div>
  );
};
