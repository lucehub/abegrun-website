
-- 1. Runner table extensions
ALTER TABLE public.runners
  ADD COLUMN IF NOT EXISTS runner_id TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS whatsapp TEXT,
  ADD COLUMN IF NOT EXISTS photo_url TEXT,
  ADD COLUMN IF NOT EXISTS transport_mode TEXT,
  ADD COLUMN IF NOT EXISTS total_earned NUMERIC NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS completion_rate NUMERIC NOT NULL DEFAULT 100,
  ADD COLUMN IF NOT EXISTS ban_reason TEXT,
  ADD COLUMN IF NOT EXISTS ban_notes TEXT,
  ADD COLUMN IF NOT EXISTS ban_type TEXT,
  ADD COLUMN IF NOT EXISTS ban_until TIMESTAMPTZ;

-- Migrate "approved" -> "active"
UPDATE public.runners SET status = 'active' WHERE status = 'approved';

-- Update RLS to include active
DROP POLICY IF EXISTS "Public can view public approved runners" ON public.runners;
CREATE POLICY "Public can view public active runners"
  ON public.runners FOR SELECT
  USING (is_public = true AND status IN ('active', 'approved'));

-- Auto-generate runner_id ABR-YYYY-XXXX
CREATE OR REPLACE FUNCTION public.assign_runner_id()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  yr TEXT := to_char(now(), 'YYYY');
  next_num INT;
BEGIN
  IF NEW.runner_id IS NULL OR NEW.runner_id = '' THEN
    SELECT COALESCE(MAX(CAST(split_part(runner_id, '-', 3) AS INT)), 0) + 1
      INTO next_num
      FROM public.runners
      WHERE runner_id LIKE 'ABR-' || yr || '-%';
    NEW.runner_id := 'ABR-' || yr || '-' || lpad(next_num::text, 4, '0');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS runners_assign_id ON public.runners;
CREATE TRIGGER runners_assign_id
  BEFORE INSERT ON public.runners
  FOR EACH ROW EXECUTE FUNCTION public.assign_runner_id();

-- Backfill runner_id for existing rows
DO $$
DECLARE
  rec RECORD;
  yr TEXT := to_char(now(), 'YYYY');
  n INT := 0;
BEGIN
  SELECT COALESCE(MAX(CAST(split_part(runner_id, '-', 3) AS INT)), 0)
    INTO n FROM public.runners WHERE runner_id LIKE 'ABR-' || yr || '-%';
  FOR rec IN SELECT id FROM public.runners WHERE runner_id IS NULL ORDER BY created_at LOOP
    n := n + 1;
    UPDATE public.runners SET runner_id = 'ABR-' || yr || '-' || lpad(n::text, 4, '0') WHERE id = rec.id;
  END LOOP;
END $$;

-- 2. FAQ table
CREATE TABLE IF NOT EXISTS public.faqs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'customer',
  order_index INT NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active faqs"
  ON public.faqs FOR SELECT USING (active = true);
CREATE POLICY "Admins can view all faqs"
  ON public.faqs FOR SELECT USING (private.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can insert faqs"
  ON public.faqs FOR INSERT WITH CHECK (private.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update faqs"
  ON public.faqs FOR UPDATE USING (private.has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (private.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete faqs"
  ON public.faqs FOR DELETE USING (private.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER faqs_set_updated_at BEFORE UPDATE ON public.faqs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. CMS content table (key-value JSON per page)
CREATE TABLE IF NOT EXISTS public.cms_content (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  page TEXT NOT NULL,
  key TEXT NOT NULL,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (page, key)
);
ALTER TABLE public.cms_content ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view cms content"
  ON public.cms_content FOR SELECT USING (true);
CREATE POLICY "Admins can insert cms"
  ON public.cms_content FOR INSERT WITH CHECK (private.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update cms"
  ON public.cms_content FOR UPDATE USING (private.has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (private.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete cms"
  ON public.cms_content FOR DELETE USING (private.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER cms_content_set_updated_at BEFORE UPDATE ON public.cms_content
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. Runner photos storage bucket
INSERT INTO storage.buckets (id, name, public)
  VALUES ('runner-photos', 'runner-photos', true)
  ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Runner photos are publicly readable"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'runner-photos');

CREATE POLICY "Admins can upload runner photos"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'runner-photos' AND private.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update runner photos"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'runner-photos' AND private.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete runner photos"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'runner-photos' AND private.has_role(auth.uid(), 'admin'::app_role));
