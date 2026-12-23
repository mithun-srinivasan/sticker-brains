-- Supabase refuses an UPDATE without a WHERE when it comes through the API, so name the one row.
create or replace function public.visit(p_new boolean) returns bigint
language plpgsql security definer set search_path = '' as $$
declare
  v_total bigint;
begin
  if p_new then
    update public.visitors set total = total + 1 where only_row returning total into v_total;
  else
    select total into v_total from public.visitors;
  end if;
  return v_total;
end $$;
