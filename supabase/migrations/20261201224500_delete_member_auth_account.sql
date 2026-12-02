BEGIN;

SET LOCAL search_path TO '';

CREATE OR REPLACE FUNCTION public.delete_member_account(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  actor_role text;
  target_role text;
  target_is_pastor boolean;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication is required to delete member accounts.';
  END IF;
  IF target_user_id IS NULL THEN
    RAISE EXCEPTION 'A member must be selected.';
  END IF;
  IF target_user_id = auth.uid() THEN
    RAISE EXCEPTION 'You cannot delete your own account.';
  END IF;

  PERFORM profile.id
  FROM public.profiles AS profile
  WHERE profile.id IN (auth.uid(), target_user_id)
  ORDER BY profile.id
  FOR UPDATE;

  SELECT profile.role
  INTO actor_role
  FROM public.profiles AS profile
  WHERE profile.id = auth.uid();

  IF actor_role NOT IN ('admin', 'super_admin') OR actor_role IS NULL THEN
    RAISE EXCEPTION 'Only administrators can delete member accounts.';
  END IF;

  SELECT profile.role, profile.is_pastor
  INTO target_role, target_is_pastor
  FROM public.profiles AS profile
  WHERE profile.id = target_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Member not found or cannot be deleted.';
  END IF;
  IF target_role = 'super_admin' THEN
    RAISE EXCEPTION 'Super Admin accounts cannot be deleted.';
  END IF;
  IF actor_role = 'admin'
    AND (
      target_role <> 'member'
      OR target_is_pastor IS DISTINCT FROM false
    )
  THEN
    RAISE EXCEPTION 'Admins may delete ordinary Member accounts only.';
  END IF;

  DELETE FROM auth.users AS auth_user
  WHERE auth_user.id = target_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Member not found or cannot be deleted.';
  END IF;
END;
$function$;

ALTER FUNCTION public.delete_member_account(uuid) OWNER TO postgres;

REVOKE EXECUTE ON FUNCTION public.delete_member_account(uuid)
  FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.delete_member_account(uuid)
  TO authenticated;

COMMIT;
