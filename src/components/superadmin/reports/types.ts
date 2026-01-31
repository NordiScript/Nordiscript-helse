import type { DateRange } from "react-day-picker";

export type ReportsDateRange = DateRange;

export interface LanguagePackageSubscription {
  id: string;
  organization_id: string;
  activated_at: string | null;
  locked_price: number | null;
  billing_status: string | null;
  organization: {
    id: string;
    name: string;
    customer_number: string | null;
  } | null;
}

export interface Organization {
  id: string;
  name: string;
  customer_number: string | null;
  organization_number: string | null;
  status: string | null;
  mrr_value: number | null;
  created_at: string;
  contract_start_date: string | null;
  contract_end_date: string | null;
  website: string | null;
  invoice_email: string | null;
  churn_date: string | null;
  churn_reason: string | null;
  pricing_plan?: {
    id: string;
    name: string;
  } | null;
}

export interface Session {
  id: string;
  user_id: string;
  session_date: string;
  is_completed: boolean;
  created_at: string;
}

export interface SupportTicket {
  id: string;
  rating: number | null;
  rating_comment: string | null;
  rated_at: string | null;
  status: string;
  assigned_to: string | null;
  created_at: string;
  resolved_at: string | null;
}

export interface StaffProfile {
  id: string;
  full_name: string | null;
  email: string | null;
}

export interface Profile {
  id: string;
  user_id: string | null;
  full_name: string | null;
  organization_id: string | null;
  created_at: string;
}

export interface ReportsContextData {
  organizations: Organization[];
  sessions: Session[];
  supportTickets: SupportTicket[];
  staffProfiles: StaffProfile[];
  profiles: Profile[];
  languagePackageSubscriptions: LanguagePackageSubscription[];
  languagePackageAddon: { base_price: number; name: string } | null;
  dateRange: DateRange | undefined;
  setDateRange: (range: DateRange | undefined) => void;
}

export const LANGUAGE_PACKAGE_ADDON_ID = "288ed6fe-68f9-47b6-b34f-514ee5accfa1";

export const COLORS = ["hsl(var(--primary))", "hsl(var(--secondary))", "hsl(var(--accent))", "hsl(var(--muted))"];

export const STATUS_COLORS: Record<string, string> = {
  Aktiv: "hsl(142, 71%, 45%)",
  Pauset: "hsl(48, 96%, 53%)",
  Oppsagt: "hsl(25, 95%, 53%)",
  Churned: "hsl(0, 84%, 60%)",
};

export const RATING_COLORS = ["hsl(0, 84%, 60%)", "hsl(25, 95%, 53%)", "hsl(48, 96%, 53%)", "hsl(100, 60%, 45%)", "hsl(142, 71%, 45%)"];
