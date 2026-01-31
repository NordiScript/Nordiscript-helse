-- Add customer satisfaction rating fields to support_tickets
ALTER TABLE public.support_tickets
ADD COLUMN rating smallint CHECK (rating >= 1 AND rating <= 5),
ADD COLUMN rating_comment text,
ADD COLUMN rated_at timestamp with time zone;

-- Add index for rating queries (useful for reports)
CREATE INDEX idx_support_tickets_rating ON public.support_tickets(rating) WHERE rating IS NOT NULL;
CREATE INDEX idx_support_tickets_rated_at ON public.support_tickets(rated_at) WHERE rated_at IS NOT NULL;

-- Comment for documentation
COMMENT ON COLUMN public.support_tickets.rating IS 'Customer satisfaction rating 1-5 stars';
COMMENT ON COLUMN public.support_tickets.rating_comment IS 'Optional feedback comment from customer';
COMMENT ON COLUMN public.support_tickets.rated_at IS 'Timestamp when customer submitted the rating';