
-- Fix WARN 1: search_path
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- Fix WARN 2-4: tighten WITH CHECK (true) on public-insert policies
DROP POLICY IF EXISTS "comments_public_insert" ON public.comments;
CREATE POLICY "comments_public_insert" ON public.comments FOR INSERT WITH CHECK (
  status = 'pending'
  AND char_length(name) BETWEEN 1 AND 100
  AND char_length(email) BETWEEN 3 AND 255
  AND char_length(body) BETWEEN 1 AND 5000
);

DROP POLICY IF EXISTS "job_apps_public_insert" ON public.job_applications;
CREATE POLICY "job_apps_public_insert" ON public.job_applications FOR INSERT WITH CHECK (
  char_length(name) BETWEEN 1 AND 150
  AND char_length(email) BETWEEN 3 AND 255
  AND (cover_letter IS NULL OR char_length(cover_letter) <= 10000)
  AND status = 'new'
);

DROP POLICY IF EXISTS "contact_public_insert" ON public.contact_messages;
CREATE POLICY "contact_public_insert" ON public.contact_messages FOR INSERT WITH CHECK (
  char_length(name) BETWEEN 1 AND 150
  AND char_length(email) BETWEEN 3 AND 255
  AND char_length(message) BETWEEN 1 AND 5000
  AND is_read = false
);

DROP POLICY IF EXISTS "newsletter_public_insert" ON public.newsletter_subs;
CREATE POLICY "newsletter_public_insert" ON public.newsletter_subs FOR INSERT WITH CHECK (
  char_length(email) BETWEEN 3 AND 255
  AND confirmed = false
);

-- Fix WARN 5: prevent listing public-media bucket; allow individual file reads
DROP POLICY IF EXISTS "public_media_read" ON storage.objects;
-- Public can read individual objects only when name is known (no list).
-- We accomplish this by removing the broad SELECT. Public bucket URLs still work via CDN.
CREATE POLICY "public_media_staff_list" ON storage.objects FOR SELECT USING (
  bucket_id = 'public-media' AND public.is_staff(auth.uid())
);
