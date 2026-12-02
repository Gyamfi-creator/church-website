-- Before applying this migration, run the duplicate check separately.
-- Do not apply if duplicate_groups is greater than zero.
-- SELECT COUNT(*) AS duplicate_groups
-- FROM (
--   SELECT member_id, service_date, service_type
--   FROM public.attendance
--   GROUP BY member_id, service_date, service_type
--   HAVING COUNT(*) > 1
-- ) AS duplicates;

BEGIN;

SET LOCAL search_path TO '';

DO $preflight$
DECLARE
  v_function_owner oid;
  v_security_definer boolean;
  v_profiles_owner oid;
  v_profiles_rls_enabled boolean;
  v_profiles_force_rls boolean;
  v_owner_bypasses_rls boolean;
  v_can_insert_profile_fields boolean;
  v_can_assign_membership_id boolean;
  v_trigger_enabled boolean;
  v_membership_trigger_enabled boolean;
BEGIN
  SELECT p.proowner, p.prosecdef
  INTO v_function_owner, v_security_definer
  FROM pg_proc AS p
  JOIN pg_namespace AS n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public'
    AND p.proname = 'handle_new_user'
    AND p.pronargs = 0;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Profile creation requires public.handle_new_user() to exist.';
  END IF;
  IF NOT v_security_definer THEN
    RAISE EXCEPTION 'Profile creation requires public.handle_new_user() to be SECURITY DEFINER.';
  END IF;

  SELECT
    c.relowner,
    c.relrowsecurity,
    c.relforcerowsecurity,
    r.rolsuper OR r.rolbypassrls
  INTO
    v_profiles_owner,
    v_profiles_rls_enabled,
    v_profiles_force_rls,
    v_owner_bypasses_rls
  FROM pg_class AS c
  JOIN pg_roles AS r ON r.oid = v_function_owner
  WHERE c.oid = 'public.profiles'::regclass;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Could not verify the public.profiles table owner and RLS settings.';
  END IF;

  SELECT bool_and(
    has_column_privilege(
      v_function_owner,
      'public.profiles',
      required.column_name,
      'INSERT'
    )
  )
  INTO v_can_insert_profile_fields
  FROM (
    VALUES
      ('id'),
      ('full_name'),
      ('email'),
      ('phone'),
      ('gender'),
      ('date_of_birth'),
      ('address'),
      ('ministry'),
      ('branch'),
      ('reason')
  ) AS required(column_name);

  SELECT
    has_sequence_privilege(
      v_function_owner,
      'public.membership_id_seq',
      'USAGE'
    )
    OR has_sequence_privilege(
      v_function_owner,
      'public.membership_id_seq',
      'UPDATE'
    )
  INTO v_can_assign_membership_id;

  SELECT EXISTS (
    SELECT 1
    FROM pg_trigger AS trigger_info
    WHERE trigger_info.tgrelid = 'auth.users'::regclass
      AND trigger_info.tgname = 'on_auth_user_created'
      AND trigger_info.tgfoid = 'public.handle_new_user()'::regprocedure
      AND trigger_info.tgenabled IN ('O', 'A')
  )
  INTO v_trigger_enabled;

  SELECT EXISTS (
    SELECT 1
    FROM pg_trigger AS trigger_info
    WHERE trigger_info.tgrelid = 'public.profiles'::regclass
      AND trigger_info.tgname = 'assign_member_number'
      AND trigger_info.tgfoid = 'public.assign_membership_id()'::regprocedure
      AND trigger_info.tgenabled IN ('O', 'A')
  )
  INTO v_membership_trigger_enabled;

  IF NOT COALESCE(v_can_insert_profile_fields, false) THEN
    RAISE EXCEPTION 'The handle_new_user() owner lacks INSERT privileges on profile fields.';
  END IF;
  IF NOT COALESCE(v_can_assign_membership_id, false) THEN
    RAISE EXCEPTION 'The handle_new_user() owner cannot use public.membership_id_seq.';
  END IF;
  IF NOT v_trigger_enabled THEN
    RAISE EXCEPTION 'The auth.users profile-creation trigger is not enabled.';
  END IF;
  IF NOT v_membership_trigger_enabled THEN
    RAISE EXCEPTION 'The profile membership-ID trigger is not enabled.';
  END IF;
  IF v_profiles_rls_enabled
    AND NOT (
      v_owner_bypasses_rls
      OR (
        NOT v_profiles_force_rls
        AND v_function_owner = v_profiles_owner
      )
    )
  THEN
    RAISE EXCEPTION 'The handle_new_user() owner may be blocked by profiles RLS after the self-insert policy is removed.';
  END IF;
END;
$preflight$;

REVOKE TRUNCATE, TRIGGER ON TABLE
  public.attendance,
  public.contributions,
  public.events,
  public.gallery_photos,
  public.prayer_requests,
  public.profiles
FROM anon, authenticated;

REVOKE INSERT ON TABLE public.profiles FROM authenticated;
REVOKE INSERT (
  id, full_name, email, phone, gender, date_of_birth, address,
  membership_id, ministry, created_at, updated_at, branch, reason,
  role, approval_status, is_pastor
) ON TABLE public.profiles FROM authenticated;
DROP POLICY IF EXISTS "Members can insert their own profile" ON public.profiles;

GRANT INSERT ON TABLE public.attendance TO authenticated;
CREATE UNIQUE INDEX IF NOT EXISTS attendance_member_date_service_key
  ON public.attendance (member_id, service_date, service_type);

CREATE OR REPLACE FUNCTION public.set_member_admin_status(
  target_user_id uuid,
  make_admin boolean
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_super_admin() THEN
    RAISE EXCEPTION 'Only the Super Admin can manage administrator roles.';
  END IF;
  IF target_user_id IS NULL THEN
    RAISE EXCEPTION 'A member must be selected.';
  END IF;
  IF target_user_id = auth.uid() THEN
    RAISE EXCEPTION 'You cannot change your own administrator role.';
  END IF;
  IF make_admin IS NULL THEN
    RAISE EXCEPTION 'An administrator status must be selected.';
  END IF;

  UPDATE public.profiles AS profile
  SET role = CASE WHEN make_admin THEN 'admin' ELSE 'member' END,
      is_pastor = CASE WHEN make_admin THEN profile.is_pastor ELSE false END
  WHERE profile.id = target_user_id
    AND profile.role IN ('member', 'admin');

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Member not found or cannot be changed.';
  END IF;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.set_member_admin_status(uuid, boolean)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_member_admin_status(uuid, boolean)
  TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.is_super_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated, service_role;

ALTER FUNCTION public.set_member_approval_status(uuid, text) SET search_path TO '';
ALTER FUNCTION public.set_member_pastor_status(uuid, boolean) SET search_path TO '';
ALTER FUNCTION public.can_manage_gallery() SET search_path TO '';
ALTER FUNCTION public.can_manage_prayer_requests() SET search_path TO '';

UPDATE storage.buckets
SET file_size_limit = 10485760,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp']
WHERE id = 'church-gallery';

UPDATE storage.buckets
SET file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
WHERE id = 'event-flyers';

COMMIT;
