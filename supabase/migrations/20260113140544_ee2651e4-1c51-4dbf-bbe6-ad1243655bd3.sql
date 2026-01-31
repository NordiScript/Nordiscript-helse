-- Add billing fields to customer_subscriptions
ALTER TABLE public.customer_subscriptions 
ADD COLUMN IF NOT EXISTS billing_status text DEFAULT NULL CHECK (billing_status IN ('pending', 'synced', 'billed', 'cancelled')),
ADD COLUMN IF NOT EXISTS locked_price numeric DEFAULT NULL,
ADD COLUMN IF NOT EXISTS billing_ready_at timestamp with time zone DEFAULT NULL,
ADD COLUMN IF NOT EXISTS synced_at timestamp with time zone DEFAULT NULL,
ADD COLUMN IF NOT EXISTS fiken_invoice_id text DEFAULT NULL;

-- Add index for billing queue queries
CREATE INDEX IF NOT EXISTS idx_customer_subscriptions_billing_status 
ON public.customer_subscriptions(billing_status) 
WHERE billing_status = 'pending';

-- Add index for organization lookups
CREATE INDEX IF NOT EXISTS idx_customer_subscriptions_org_billing 
ON public.customer_subscriptions(organization_id, billing_status);