
-- Add missing UPDATE policy for newsletter_subs
-- This allows staff members (admins, editors, authors) to confirm/unconfirm subscribers

DROP POLICY IF EXISTS "newsletter_staff_update" ON public.newsletter_subs;

CREATE POLICY "newsletter_staff_update" ON public.newsletter_subs 
FOR UPDATE 
USING (public.is_staff(auth.uid())) 
WITH CHECK (public.is_staff(auth.uid()));

-- Verify the table has RLS enabled (it should be, but just in case)
ALTER TABLE public.newsletter_subs ENABLE ROW LEVEL SECURITY;
