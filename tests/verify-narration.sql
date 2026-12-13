-- Run in the same Supabase SQL Editor before the first generation.
-- All test rows roll back. PostgreSQL identity values may advance.
begin;
set local lock_timeout = '3s';
set local role service_role;
do $verify$
declare
  p jsonb := '{"action":"reserve","id":"verify-a","client":"verification","input_cap":3000,"output_cap":500,"enabled":true,"tokens":3500,"money":750000}';
  r jsonb;
begin
  if has_function_privilege('anon','public.orbit_narration(jsonb)','execute')
    or has_function_privilege('authenticated','public.orbit_narration(jsonb)','execute')
    or has_schema_privilege('anon','orbit_private','usage')
    or has_schema_privilege('authenticated','orbit_private','usage')
  then raise exception 'Public access detected'; end if;
  r := public.orbit_narration(p);
  if r->>'state' is distinct from 'reserved' then raise exception 'Reservation failed'; end if;
  if public.orbit_narration(p || '{"money":2000000000,"tokens":1000000}') ->> 'state' is distinct from 'blocked'
    then raise exception 'Duplicate admitted'; end if;
  perform public.orbit_narration(jsonb_build_object('action','finish','ticket',r->'ticket','id','verify-a','i',100,'o',10,'text','fixture'));
  if public.orbit_narration(p)->>'text' is distinct from 'fixture' then raise exception 'Cache failed'; end if;
  p := p || '{"id":"verify-b","client":"verification-b"}';
  if public.orbit_narration(p || '{"tokens":3610,"money":770999}')->>'state' is distinct from 'blocked'
    then raise exception 'Money check failed'; end if;
  if public.orbit_narration(p || '{"tokens":3609,"money":771000}')->>'state' is distinct from 'blocked'
    then raise exception 'Token check failed'; end if;
  if public.orbit_narration(p || '{"tokens":3610,"money":771000}')->>'state' is distinct from 'reserved'
    then raise exception 'Reconciliation failed'; end if;
  p := p || '{"id":"verify-a","client":"rate-fixture"}';
  for n in 1..5 loop
    if public.orbit_narration(p)->>'state' is distinct from 'hit' then raise exception 'Early rate block'; end if;
  end loop;
  if public.orbit_narration(p)->>'state' is distinct from 'blocked' then raise exception 'Client rate failed'; end if;
  for n in 12..30 loop
    if public.orbit_narration(p || jsonb_build_object('client',n))->>'state' is distinct from 'hit' then raise exception 'Early global block'; end if;
  end loop;
  if public.orbit_narration(p || '{"client":"last"}')->>'state' is distinct from 'blocked' then raise exception 'Global rate failed'; end if;
end $verify$;
reset role;
select 'Passed' as checks, sum(tokens) as expected_3610, sum(nusd) as expected_771000
from orbit_private.calls;
rollback;
