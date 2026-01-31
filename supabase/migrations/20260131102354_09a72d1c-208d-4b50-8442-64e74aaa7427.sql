-- ===========================================
-- DYNAMISK PRISINDEKS-SYSTEM FOR STUDENTER
-- ===========================================

-- 1. Prisindekser (kaffe, pizza, jeans)
CREATE TABLE public.price_indices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL, -- 'coffee', 'pizza', 'jeans'
  name text NOT NULL, -- 'Kaffeindeks', 'Pizzaindeks', 'Jeansindeks'
  icon text, -- '☕', '🍕', '👖'
  description text,
  base_unit text NOT NULL, -- 'latte_oat_milk', 'pepperoni_medium', 'levis_501'
  base_location text DEFAULT 'Norway',
  current_price numeric(10,2) NOT NULL DEFAULT 0,
  last_updated_at timestamptz,
  update_source text, -- URL eller API-kilde
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. Historikk for prisindekser
CREATE TABLE public.price_index_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  price_index_id uuid REFERENCES public.price_indices(id) ON DELETE CASCADE NOT NULL,
  price numeric(10,2) NOT NULL,
  recorded_at timestamptz DEFAULT now(),
  source_data jsonb -- rå data fra kilde
);

-- 3. Studentabonnementsplaner (koblet til indekser)
CREATE TABLE public.student_subscription_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL, -- 'week', 'month', 'semester'
  name text NOT NULL,
  display_name text,
  price_index_id uuid REFERENCES public.price_indices(id),
  price_multiplier numeric(4,2) DEFAULT 1.0, -- f.eks. 1.0 = 1 kaffe, 4.0 = 4 kaffer
  interval text NOT NULL, -- 'week', 'month', 'semester'
  interval_count integer DEFAULT 1,
  usage_limit_hours integer, -- NULL = ubegrenset
  usage_period text, -- 'week', 'month', 'semester' (for rollover-beregning)
  is_recurring boolean DEFAULT true,
  stripe_product_id text,
  stripe_price_id text, -- aktiv pris (oppdateres ved indeksendring)
  is_active boolean DEFAULT true,
  sort_order integer DEFAULT 0,
  features jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 4. Brukerabonnementer
CREATE TABLE public.user_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  plan_id uuid REFERENCES public.student_subscription_plans(id) NOT NULL,
  stripe_subscription_id text,
  stripe_customer_id text,
  locked_price numeric(10,2), -- pris ved registrering (price lock)
  status text DEFAULT 'active', -- 'active', 'paused', 'cancelled', 'expired', 'trial'
  current_period_start timestamptz,
  current_period_end timestamptz,
  trial_ends_at timestamptz,
  cancelled_at timestamptz,
  cancel_at_period_end boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 5. Brukssporing (timer brukt)
CREATE TABLE public.usage_tracking (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  subscription_id uuid REFERENCES public.user_subscriptions(id),
  period_start timestamptz NOT NULL,
  period_end timestamptz NOT NULL,
  hours_used numeric(6,2) DEFAULT 0,
  hours_limit integer, -- fra planen, eller NULL for ubegrenset
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, period_start, period_end)
);

-- 6. Gratis prøveperiode-sporing
CREATE TABLE public.free_trial_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  hours_used numeric(6,2) DEFAULT 0,
  hours_limit numeric(6,2) DEFAULT 2.0, -- 2 timer gratis
  started_at timestamptz DEFAULT now(),
  expires_at timestamptz, -- kan være NULL for permanent 2-timers grense
  is_exhausted boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

-- Indekser for ytelse
CREATE INDEX idx_price_index_history_index ON public.price_index_history(price_index_id);
CREATE INDEX idx_price_index_history_date ON public.price_index_history(recorded_at DESC);
CREATE INDEX idx_user_subscriptions_user ON public.user_subscriptions(user_id);
CREATE INDEX idx_user_subscriptions_status ON public.user_subscriptions(status);
CREATE INDEX idx_usage_tracking_user_period ON public.usage_tracking(user_id, period_start, period_end);
CREATE INDEX idx_free_trial_user ON public.free_trial_usage(user_id);

-- RLS
ALTER TABLE public.price_indices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_index_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.free_trial_usage ENABLE ROW LEVEL SECURITY;

-- Prisindekser og planer er offentlig lesbare
CREATE POLICY "Prisindekser er offentlig lesbare" ON public.price_indices
  FOR SELECT USING (true);

CREATE POLICY "Prishistorikk er offentlig lesbar" ON public.price_index_history
  FOR SELECT USING (true);

CREATE POLICY "Abonnementsplaner er offentlig lesbare" ON public.student_subscription_plans
  FOR SELECT USING (true);

-- Brukerdata krever autentisering
CREATE POLICY "Brukere kan se egne abonnementer" ON public.user_subscriptions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Brukere kan opprette egne abonnementer" ON public.user_subscriptions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Brukere kan oppdatere egne abonnementer" ON public.user_subscriptions
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Brukere kan se egen bruk" ON public.usage_tracking
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Brukere kan se egen prøveperiode" ON public.free_trial_usage
  FOR SELECT USING (auth.uid() = user_id);

-- Service role policies for edge functions
CREATE POLICY "Service kan administrere abonnementer" ON public.user_subscriptions
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY "Service kan administrere bruk" ON public.usage_tracking
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY "Service kan administrere prøveperioder" ON public.free_trial_usage
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY "Service kan oppdatere prisindekser" ON public.price_indices
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY "Service kan logge prishistorikk" ON public.price_index_history
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Trigger for updated_at
CREATE TRIGGER update_price_indices_updated_at
  BEFORE UPDATE ON public.price_indices
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_student_subscription_plans_updated_at
  BEFORE UPDATE ON public.student_subscription_plans
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_subscriptions_updated_at
  BEFORE UPDATE ON public.user_subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_usage_tracking_updated_at
  BEFORE UPDATE ON public.usage_tracking
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_free_trial_usage_updated_at
  BEFORE UPDATE ON public.free_trial_usage
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Sett inn grunndata for prisindekser
INSERT INTO public.price_indices (slug, name, icon, description, base_unit, current_price) VALUES
  ('coffee', 'Kaffeindeks', '☕', 'Pris på en latte med havremelk i Norge', 'latte_oat_milk', 65.00),
  ('pizza', 'Pizzaindeks', '🍕', 'Pris på en pepperoni pizza (medium) i Norge', 'pepperoni_medium', 189.00),
  ('jeans', 'Jeansindeks', '👖', 'Pris på Levi''s 501 jeans i Norge', 'levis_501', 1199.00);

-- Sett inn studentabonnementsplaner
INSERT INTO public.student_subscription_plans (slug, name, display_name, price_index_id, price_multiplier, interval, interval_count, usage_limit_hours, usage_period, is_recurring, sort_order, features) VALUES
  ('week', 'Uke', 'Ukespakke', (SELECT id FROM public.price_indices WHERE slug = 'coffee'), 1.0, 'week', 1, 10, 'week', true, 10, '["10 timer transkripsjon", "Forelesningsnotater", "Sammendrag", "Quiz og flashcards"]'::jsonb),
  ('month', 'Måned', 'Månedspakke', (SELECT id FROM public.price_indices WHERE slug = 'pizza'), 1.0, 'month', 1, 40, 'month', true, 20, '["40 timer transkripsjon", "Forelesningsnotater", "Sammendrag", "Quiz og flashcards", "Alle maler"]'::jsonb),
  ('semester', 'Semester', 'Semesterpakke', (SELECT id FROM public.price_indices WHERE slug = 'jeans'), 1.0, 'month', 4, NULL, 'semester', true, 30, '["Ubegrenset transkripsjon", "Forelesningsnotater", "Sammendrag", "Quiz og flashcards", "Alle maler", "Team-samarbeid", "Prioritert support"]'::jsonb);