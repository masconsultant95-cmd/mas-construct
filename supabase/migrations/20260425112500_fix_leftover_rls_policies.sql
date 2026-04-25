-- Fix RLS policies to support the new role structure (super_admin / admin)
-- Most tables should permit access to 'is_staff' (both roles)

-- 1. Site Settings
DROP POLICY IF EXISTS "site_settings_admin_write" ON public.site_settings;
CREATE POLICY "site_settings_staff_write" 
ON public.site_settings 
FOR ALL 
USING (public.is_staff(auth.uid())) 
WITH CHECK (public.is_staff(auth.uid()));

-- 2. Menus
DROP POLICY IF EXISTS "menus_admin_write" ON public.menus;
CREATE POLICY "menus_staff_write" 
ON public.menus 
FOR ALL 
USING (public.is_staff(auth.uid())) 
WITH CHECK (public.is_staff(auth.uid()));

-- 3. Profiles
DROP POLICY IF EXISTS "profiles_admin_all" ON public.profiles;
CREATE POLICY "profiles_staff_all" 
ON public.profiles 
FOR ALL 
USING (public.is_staff(auth.uid())) 
WITH CHECK (public.is_staff(auth.uid()));

-- Ensure other policies use is_staff which already handles both roles
