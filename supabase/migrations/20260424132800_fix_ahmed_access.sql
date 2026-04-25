-- Migration to fix access for ahmed@test.com
DO $$
DECLARE
    uid UUID;
BEGIN
    -- Get the user ID for ahmed@test.com
    SELECT id INTO uid FROM auth.users WHERE email = 'ahmed@test.com';

    -- If the user exists, ensure they have at least the 'admin' role
    IF uid IS NOT NULL THEN
        INSERT INTO public.user_roles (user_id, role)
        VALUES (uid, 'admin')
        ON CONFLICT (user_id) DO UPDATE SET role = 'admin';
        
        RAISE NOTICE 'User ahmed@test.com assigned admin role.';
    ELSE
        RAISE NOTICE 'User ahmed@test.com not found. Please ensure they have signed up first.';
    END IF;
END $$;
