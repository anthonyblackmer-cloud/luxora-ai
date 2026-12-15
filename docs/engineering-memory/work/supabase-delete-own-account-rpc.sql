-- Founder deploy on Luxora Supabase (SQL editor) before store builds that offer OTP sign-in.
-- Enables client RPC delete_own_account used by CloudTripsAuthService.deleteAccountAndCloudData.

create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not_authenticated';
  end if;

  delete from public.user_saved_trips where user_id = uid;

  -- Requires privileges to delete from auth.users (security definer as postgres/supabase_admin).
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_own_account() from public;
grant execute on function public.delete_own_account() to authenticated;
