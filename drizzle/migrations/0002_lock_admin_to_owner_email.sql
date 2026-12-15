DROP TRIGGER IF EXISTS assign_first_admin_on_signup ON auth.users;
DROP FUNCTION IF EXISTS public.assign_first_admin();

CREATE FUNCTION public.assign_owner_admin_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF lower(NEW.email) = 'piofficialreception@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.assign_owner_admin_role() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER assign_owner_admin_role_on_signup
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.assign_owner_admin_role();