-- Existing installation only. Replace just the RPC body, retaining grants.
begin;
create or replace function public.orbit_narration(p jsonb) returns jsonb
language plpgsql security definer set search_path = pg_catalog, orbit_private, pg_temp as $$
declare
  k text := p->>'id';
  c text := p->>'client';
  a int := (p->>'input_cap')::int;
  b int := (p->>'output_cap')::int;
  i int := (p->>'i')::int;
  o int := (p->>'o')::int;
  cost bigint := 150::bigint*a + 600::bigint*b;
  entry calls%rowtype;
  t bigint;
  denied constant jsonb := '{"state":"blocked"}';
begin
  -- Serialize all checks and writes across instances. No lock during HTTP.
  perform pg_advisory_xact_lock(814790216);
  if p->>'action' = 'finish' then
    if (i is null) <> (o is null) or i <= 0 or o < 0 then
      raise exception 'Invalid usage';
    end if;
    update calls set actual_i=i, actual_o=o, narration=nullif(p->>'text',''),
      state=case when i>0 and o>0 and i<=max_i and o<=max_o and length(p->>'text')>0
        then 'saved' else 'failed' end
      where ticket=(p->>'ticket')::bigint and id=k and state='pending'
      returning * into strict entry;
    return jsonb_build_object('state',entry.state);
  end if;
  if p->>'action' is distinct from 'reserve' then return denied; end if;
  delete from window_log where at_time <= clock_timestamp()-interval '60 seconds';
  if (select count(*) from window_log)>=30 or (select count(*) from window_log where client=c)>=5 then
    update stats set blocked=blocked+1 where blocked is not null;
    return denied;
  end if;
  insert into window_log values (clock_timestamp(),c);
  select * into entry from calls where id=k;
  if entry.state='saved' then
    update stats set hits=hits+1 where hits is not null;
    return jsonb_build_object('state','hit','text',entry.narration);
  end if;
  update stats set misses=misses+1 where misses is not null;
  -- Failed or interrupted versions stay locked for manual review.
  if entry.ticket is null and p->>'enabled'='true' and a between 1 and 3000 and b between 16 and 500
    and (select coalesce(sum(tokens),0) from calls)+a+b <= (p->>'tokens')::bigint
    and (p->>'tokens')::bigint <= 1000000
    and (select coalesce(sum(nusd),0) from calls)+cost <= (p->>'money')::bigint
    and (p->>'money')::bigint <= 2000000000
    and not exists(select from calls where actual_i>max_i or actual_o>max_o)
  then
    insert into calls(id,max_i,max_o,reserved_nusd) values(k,a,b,cost) returning ticket into t;
    return jsonb_build_object('state','reserved','ticket',t);
  end if;
  update stats set blocked=blocked+1 where blocked is not null;
  return denied;
end $$;
commit;
