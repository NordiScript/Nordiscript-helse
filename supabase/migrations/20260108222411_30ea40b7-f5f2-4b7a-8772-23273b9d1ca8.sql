-- Create invoices table (Fiken-compatible structure)
CREATE TABLE public.invoices (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  
  -- Fiken-compatible fields
  invoice_number text NOT NULL,
  fiken_id text, -- For syncing with Fiken later
  
  -- Customer info (can be different from organization for sub-customers)
  customer_name text,
  customer_email text,
  customer_address text,
  
  -- Dates
  issue_date date NOT NULL DEFAULT CURRENT_DATE,
  due_date date NOT NULL,
  
  -- Amounts (stored as eks mva, calculated ink mva)
  net_amount numeric(12,2) NOT NULL DEFAULT 0, -- Total eks mva
  vat_amount numeric(12,2) NOT NULL DEFAULT 0, -- Total mva
  gross_amount numeric(12,2) NOT NULL DEFAULT 0, -- Total ink mva
  
  -- Payment
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'paid', 'overdue', 'cancelled')),
  paid_date date,
  paid_amount numeric(12,2) DEFAULT 0,
  
  -- Reference fields
  invoice_reference text, -- Kunde sin referanse (PO-nummer, prosjektkode, etc.)
  our_reference text, -- Vår referanse
  
  -- Fiken sync
  synced_from_fiken boolean DEFAULT false,
  fiken_last_sync timestamp with time zone,
  
  -- Document link (optional PDF)
  document_id uuid REFERENCES public.organization_documents(id),
  
  -- Metadata
  notes text,
  created_by uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create invoice_lines table for line items
CREATE TABLE public.invoice_lines (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  invoice_id uuid NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
  
  -- Line item details
  description text NOT NULL,
  quantity numeric(10,2) NOT NULL DEFAULT 1,
  unit_price numeric(12,2) NOT NULL, -- Pris eks mva per enhet
  
  -- VAT
  vat_rate numeric(5,2) NOT NULL DEFAULT 25.00, -- MVA-sats i prosent
  
  -- Calculated amounts
  net_amount numeric(12,2) NOT NULL, -- quantity * unit_price
  vat_amount numeric(12,2) NOT NULL, -- net_amount * (vat_rate/100)
  gross_amount numeric(12,2) NOT NULL, -- net_amount + vat_amount
  
  -- Optional product reference
  product_code text,
  
  -- Order
  line_order integer NOT NULL DEFAULT 0,
  
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_lines ENABLE ROW LEVEL SECURITY;

-- RLS Policies for invoices
CREATE POLICY "Super admins can manage all invoices"
  ON public.invoices FOR ALL
  USING (has_role(auth.uid(), 'super_admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'super_admin'::app_role));

CREATE POLICY "Admins can manage organization invoices"
  ON public.invoices FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role) AND organization_id = get_user_organization_id(auth.uid()))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) AND organization_id = get_user_organization_id(auth.uid()));

CREATE POLICY "Users can view organization invoices"
  ON public.invoices FOR SELECT
  USING (organization_id = get_user_organization_id(auth.uid()));

-- RLS Policies for invoice_lines
CREATE POLICY "Super admins can manage all invoice lines"
  ON public.invoice_lines FOR ALL
  USING (has_role(auth.uid(), 'super_admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'super_admin'::app_role));

CREATE POLICY "Admins can manage invoice lines for their org"
  ON public.invoice_lines FOR ALL
  USING (
    has_role(auth.uid(), 'admin'::app_role) AND 
    EXISTS (
      SELECT 1 FROM public.invoices i 
      WHERE i.id = invoice_lines.invoice_id 
      AND i.organization_id = get_user_organization_id(auth.uid())
    )
  )
  WITH CHECK (
    has_role(auth.uid(), 'admin'::app_role) AND 
    EXISTS (
      SELECT 1 FROM public.invoices i 
      WHERE i.id = invoice_lines.invoice_id 
      AND i.organization_id = get_user_organization_id(auth.uid())
    )
  );

CREATE POLICY "Users can view invoice lines for their org"
  ON public.invoice_lines FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.invoices i 
      WHERE i.id = invoice_lines.invoice_id 
      AND i.organization_id = get_user_organization_id(auth.uid())
    )
  );

-- Trigger for updated_at
CREATE TRIGGER update_invoices_updated_at
  BEFORE UPDATE ON public.invoices
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Index for faster queries
CREATE INDEX idx_invoices_organization_id ON public.invoices(organization_id);
CREATE INDEX idx_invoices_status ON public.invoices(status);
CREATE INDEX idx_invoices_due_date ON public.invoices(due_date);
CREATE INDEX idx_invoice_lines_invoice_id ON public.invoice_lines(invoice_id);