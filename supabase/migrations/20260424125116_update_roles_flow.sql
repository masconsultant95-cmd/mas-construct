-- Update roles flow to Super Admin / Admin only

DO $$ 
BEGIN
    -- 1. Temporary cast to text for migration
    ALTER TABLE public.user_roles ALTER COLUMN role TYPE text;

    -- 2. Migrate existing roles
    -- Map existing 'admin' to 'super_admin'
    -- Map others to 'admin'
    UPDATE public.user_roles SET role = 'super_admin' WHERE role = 'admin';
    UPDATE public.user_roles SET role = 'admin' WHERE role IN ('editor', 'author');

    -- 3. Replace the enum type
    DROP TYPE IF EXISTS public.app_role CASCADE;
    CREATE TYPE public.app_role AS ENUM ('super_admin', 'admin');

    -- 4. Cast back to the new enum
    ALTER TABLE public.user_roles ALTER COLUMN role TYPE public.app_role USING role::public.app_role;
END $$;

-- Update is_staff function
CREATE OR REPLACE FUNCTION public.is_staff(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role IN ('super_admin', 'admin')
  )
$$;

-- Add is_super_admin function
CREATE OR REPLACE FUNCTION public.is_super_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = 'super_admin'
  )
$$;

-- Update has_role function to use new enum type automatically since we replaced it
-- (No change needed to function definition usually, but let's re-declare to be safe)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Update RLS Policies for user_roles
-- Only Super Admins can manage roles now
DROP POLICY IF EXISTS "user_roles_admin_write" ON public.user_roles;
DROP POLICY IF EXISTS "user_roles_super_admin_all" ON public.user_roles;

CREATE POLICY "user_roles_super_admin_all" 
ON public.user_roles 
FOR ALL 
USING (public.is_super_admin(auth.uid())) 
WITH CHECK (public.is_super_admin(auth.uid()));

-- Also update policies on other tables if they used public.is_staff
-- (They will automatically use the updated is_staff function)
