export interface CustomerSubscription {
  id: string;
  organization_id: string;
  pricing_plan_id: string | null;
  addon_package_id: string | null;
  status: string;
  activated_at: string | null;
  deactivated_at: string | null;
  expires_at: string | null;
  notes: string | null;
  created_at: string;
  billing_status: string | null;
  locked_price: number | null;
  billing_ready_at: string | null;
  synced_at: string | null;
  fiken_invoice_id: string | null;
}

export interface PricingPlan {
  id: string;
  name: string;
  description: string | null;
  price: number;
  interval: string;
  persona: string | null;
  is_active: boolean;
}

export interface AddonPackage {
  id: string;
  name: string;
  description: string | null;
  base_price: number;
  is_active: boolean;
}

export interface AddonPackagePersonaPricing {
  addon_package_id: string;
  persona: string;
}

export interface CustomerSubscriptionManagerProps {
  organizationId: string;
  organizationName: string;
  persona?: string | null;
  hasAdminAccess: boolean;
  onUpdate?: () => void;
}
