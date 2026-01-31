-- Table to store calendar subscriptions (iCal URLs)
CREATE TABLE public.calendar_subscriptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  ical_url TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_synced_at TIMESTAMP WITH TIME ZONE,
  sync_error TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add external_uid to calendar events to track imported events
ALTER TABLE public.student_calendar_events 
ADD COLUMN external_uid TEXT,
ADD COLUMN subscription_id UUID REFERENCES public.calendar_subscriptions(id) ON DELETE CASCADE;

-- Index for faster lookups of external events
CREATE INDEX idx_calendar_events_external_uid ON public.student_calendar_events(external_uid) WHERE external_uid IS NOT NULL;
CREATE INDEX idx_calendar_events_subscription_id ON public.student_calendar_events(subscription_id) WHERE subscription_id IS NOT NULL;
CREATE INDEX idx_calendar_subscriptions_user_id ON public.calendar_subscriptions(user_id);

-- Enable RLS
ALTER TABLE public.calendar_subscriptions ENABLE ROW LEVEL SECURITY;

-- RLS policies for calendar subscriptions
CREATE POLICY "Users can view their own subscriptions" 
ON public.calendar_subscriptions 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own subscriptions" 
ON public.calendar_subscriptions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own subscriptions" 
ON public.calendar_subscriptions 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own subscriptions" 
ON public.calendar_subscriptions 
FOR DELETE 
USING (auth.uid() = user_id);

-- Allow service role to manage subscriptions (for cron sync)
CREATE POLICY "Service role can manage subscriptions" 
ON public.calendar_subscriptions 
FOR ALL 
USING (auth.role() = 'service_role');

-- Trigger for updated_at
CREATE TRIGGER update_calendar_subscriptions_updated_at
BEFORE UPDATE ON public.calendar_subscriptions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();