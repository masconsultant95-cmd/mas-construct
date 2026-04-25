-- Fix RLS policies for user_roles to allow admins and users to read their own roles
-- Currently, only super_admins can read the table, which blocks 'admin' users from logging in

-- 1. Allow all authenticated users to read their own role (so they can log in)
CREATE POLICY "user_roles_read_self" 
ON public.user_roles 
FOR SELECT 
TO authenticated
USING (auth.uid() = user_id);

-- 2. Allow admins and super_admins to read all roles (for the team management UI)
CREATE POLICY "user_roles_admin_read_all" 
ON public.user_roles 
FOR SELECT 
TO authenticated
USING (public.is_staff(auth.uid()));

-- Note: The existing "user_roles_super_admin_all" already handles WRITE access for super admins.
