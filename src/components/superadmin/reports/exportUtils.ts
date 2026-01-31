import { format } from "date-fns";
import * as XLSX from "xlsx";
import type { TFunction } from "i18next";
import type { Organization, SupportTicket, StaffProfile, LanguagePackageSubscription } from "./types";

// Excel Export utility
export const exportToExcel = (data: Record<string, unknown>[], filename: string) => {
  if (data.length === 0) return;
  
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Data");
  
  XLSX.writeFile(workbook, `${filename}_${format(new Date(), "yyyy-MM-dd")}.xlsx`);
};

export const exportRevenue = (organizations: Organization[], t: TFunction) => {
  const data = organizations.map((org) => ({
    [t("reports.exports.customerName")]: org.name,
    [t("reports.exports.customerNumber")]: org.customer_number || "",
    [t("reports.exports.plan")]: org.pricing_plan?.name || t("reports.exports.none"),
    [t("reports.exports.mrr")]: org.mrr_value || 0,
    [t("reports.exports.status")]: org.status || t("reports.exports.unknown"),
    [t("reports.exports.created")]: org.created_at
      ? format(new Date(org.created_at), "dd.MM.yyyy")
      : "",
  }));
  exportToExcel(data, t("reports.exports.revenueReport"));
};

export const exportCustomers = (organizations: Organization[], t: TFunction) => {
  const data = organizations.map((org) => ({
    [t("reports.exports.customerName")]: org.name,
    [t("reports.exports.customerNumber")]: org.customer_number || "",
    [t("reports.exports.orgNumber")]: org.organization_number || "",
    [t("reports.exports.status")]: org.status || t("reports.exports.unknown"),
    [t("reports.exports.plan")]: org.pricing_plan?.name || t("reports.exports.none"),
    [t("reports.exports.mrr")]: org.mrr_value || 0,
    [t("reports.exports.contractStart")]: org.contract_start_date
      ? format(new Date(org.contract_start_date), "dd.MM.yyyy")
      : "",
    [t("reports.exports.contractEnd")]: org.contract_end_date
      ? format(new Date(org.contract_end_date), "dd.MM.yyyy")
      : "",
    [t("reports.exports.website")]: org.website || "",
    [t("reports.exports.invoiceEmail")]: org.invoice_email || "",
  }));
  exportToExcel(data, t("reports.exports.customerReport"));
};

export const exportActivity = (
  monthlyActivity: Array<{ month: string; consultations: number; completed: number }>,
  t: TFunction
) => {
  const data = monthlyActivity.map((m) => ({
    [t("reports.exports.month")]: m.month,
    [t("reports.exports.totalConsultations")]: m.consultations,
    [t("reports.exports.completed")]: m.completed,
  }));
  exportToExcel(data, t("reports.exports.activityReport"));
};

export const exportChurn = (churnedOrgs: Organization[], t: TFunction) => {
  const data = churnedOrgs.map((org) => ({
    [t("reports.exports.customerName")]: org.name,
    [t("reports.exports.customerNumber")]: org.customer_number || "",
    [t("reports.exports.churnDate")]: org.churn_date
      ? format(new Date(org.churn_date), "dd.MM.yyyy")
      : "",
    [t("reports.exports.churnReason")]: org.churn_reason || t("reports.exports.notProvided"),
    [t("reports.exports.previousPlan")]: org.pricing_plan?.name || "",
    [t("reports.exports.previousMrr")]: org.mrr_value || 0,
  }));
  exportToExcel(data, t("reports.exports.churnReport"));
};

export const exportRatings = (
  tickets: SupportTicket[],
  staffProfiles: StaffProfile[],
  t: TFunction
) => {
  const data = tickets.map((ticket) => {
    const staff = staffProfiles.find((p) => p.id === ticket.assigned_to);
    return {
      [t("reports.exports.ticketId")]: ticket.id,
      [t("reports.exports.rating")]: ticket.rating,
      [t("reports.exports.comment")]: ticket.rating_comment || "",
      [t("reports.exports.ratedDate")]: ticket.rated_at
        ? format(new Date(ticket.rated_at), "dd.MM.yyyy HH:mm")
        : "",
      [t("reports.exports.staff")]: staff?.full_name || staff?.email || t("reports.exports.notAssigned"),
      [t("reports.exports.status")]: ticket.status,
    };
  });
  exportToExcel(data, t("reports.exports.satisfactionReport"));
};

export const exportLanguagePackages = (
  subscriptions: LanguagePackageSubscription[],
  basePrice: number,
  t: TFunction
) => {
  const data = subscriptions.map((sub) => {
    const price = sub.locked_price ?? basePrice;
    return {
      [t("reports.exports.organization")]: sub.organization?.name || t("reports.exports.unknown"),
      [t("reports.exports.customerNumber")]: sub.organization?.customer_number || "",
      [t("reports.exports.activatedDate")]: sub.activated_at
        ? format(new Date(sub.activated_at), "dd.MM.yyyy HH:mm")
        : "",
      [t("reports.exports.invoiceStatus")]:
        sub.billing_status === "synced"
          ? t("reports.addons.invoiced")
          : sub.billing_status === "pending"
          ? t("reports.addons.pending")
          : sub.billing_status || t("reports.exports.unknown"),
      [t("reports.exports.pricePerMonth")]: price,
      [t("reports.exports.specialPrice")]:
        sub.locked_price && sub.locked_price !== basePrice
          ? t("common.yes")
          : t("common.no"),
    };
  });
  exportToExcel(data, t("reports.exports.languagePackageReport"));
};
