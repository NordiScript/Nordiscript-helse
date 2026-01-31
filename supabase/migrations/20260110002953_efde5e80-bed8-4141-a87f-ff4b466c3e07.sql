-- Create table for rating follow-ups
CREATE TABLE public.rating_followups (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ticket_id UUID NOT NULL REFERENCES public.support_tickets(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'resolved', 'dismissed')),
  assigned_to UUID REFERENCES public.profiles(id),
  notes TEXT,
  resolution_summary TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  resolved_at TIMESTAMP WITH TIME ZONE,
  created_by UUID REFERENCES public.profiles(id),
  UNIQUE(ticket_id)
);

-- Enable RLS
ALTER TABLE public.rating_followups ENABLE ROW LEVEL SECURITY;

-- Only super_admins and admins can manage follow-ups
CREATE POLICY "Super admins can manage rating followups"
ON public.rating_followups
FOR ALL
USING (has_role(auth.uid(), 'super_admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'super_admin'::app_role));

CREATE POLICY "Admins can view rating followups"
ON public.rating_followups
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create trigger for updated_at
CREATE TRIGGER update_rating_followups_updated_at
BEFORE UPDATE ON public.rating_followups
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add index for performance
CREATE INDEX idx_rating_followups_status ON public.rating_followups(status);
CREATE INDEX idx_rating_followups_assigned_to ON public.rating_followups(assigned_to);
CREATE INDEX idx_rating_followups_ticket_id ON public.rating_followups(ticket_id);