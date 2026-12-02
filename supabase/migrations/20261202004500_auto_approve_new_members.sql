BEGIN;

SET LOCAL search_path TO '';

DO $preflight$
DECLARE
  v_function_owner oid;
BEGIN
  SELECT p.proowner
  INTO v_function_owner
  FROM pg_proc AS p
  JOIN pg_namespace AS n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public'
    AND p.proname = 'handle_new_user'
    AND p.pronargs = 0;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Member registration requires public.handle_new_user() to exist.';
  END IF;

  IF NOT has_column_privilege(
    v_function_owner,
    'public.profiles',
    'approval_status',
    'INSERT'
  ) THEN
    RAISE EXCEPTION 'The handle_new_user() owner cannot set profile approval_status.';
  END IF;
END;
$preflight$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
  INSERT INTO public.profiles (
    id,
    full_name,
    email,
    phone,
    gender,
    date_of_birth,
    address,
    ministry,
    branch,
    reason,
    approval_status
  )
  VALUES (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.email,
    new.raw_user_meta_data ->> 'phone',
    new.raw_user_meta_data ->> 'gender',
    NULLIF(new.raw_user_meta_data ->> 'date_of_birth', '')::date,
    new.raw_user_meta_data ->> 'address',
    new.raw_user_meta_data ->> 'ministry',
    new.raw_user_meta_data ->> 'preferred_branch',
    new.raw_user_meta_data ->> 'reason_for_joining',
    'approved'
  );

  RETURN new;
END;
$function$;

COMMIT;
