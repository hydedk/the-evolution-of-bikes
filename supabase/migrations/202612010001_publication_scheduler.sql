-- Independent clock for the existing GitHub Pages workflow. No article data.
begin;

create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

create schema if not exists teob_automation;
revoke all on schema teob_automation from public, anon, authenticated, service_role;

create table if not exists teob_automation.publication_dispatches (
  scheduled_at timestamptz primary key,
  requested_at timestamptz not null default clock_timestamp(),
  request_id bigint
);
alter table teob_automation.publication_dispatches enable row level security;
revoke all on teob_automation.publication_dispatches from public, anon, authenticated, service_role;

create or replace function teob_automation.is_publication_slot(moment timestamptz)
returns boolean
language sql stable strict
set search_path = pg_catalog
as $function$
  select case
    when extract(hour from local_time) = 9
      then extract(minute from local_time) in (15, 20, 25, 35, 50)
    when extract(hour from local_time) between 10 and 23
      then extract(minute from local_time) in (5, 20, 35, 50)
    else false
  end
  from (select moment at time zone 'Europe/Copenhagen' as local_time) as clock;
$function$;
revoke all on function teob_automation.is_publication_slot(timestamptz) from public, anon, authenticated, service_role;

create or replace function teob_automation.dispatch_publication()
returns jsonb
language plpgsql security definer
set search_path = pg_catalog
as $function$
declare
  moment timestamptz := clock_timestamp();
  slot timestamptz := date_trunc('minute', moment);
  inserted_slot timestamptz;
  workflow_token text;
  queued_request bigint;
begin
  if not teob_automation.is_publication_slot(moment) then
    return jsonb_build_object('state', 'outside_window');
  end if;

  select decrypted_secret into workflow_token
    from vault.decrypted_secrets
    where name = 'teob_github_workflow_token';
  if workflow_token is null or length(workflow_token) = 0 then
    raise exception 'TEOB workflow credential is not configured';
  end if;

  insert into teob_automation.publication_dispatches(scheduled_at)
    values (slot)
    on conflict do nothing
    returning scheduled_at into inserted_slot;
  if inserted_slot is null then
    return jsonb_build_object('state', 'already_requested', 'slot', slot);
  end if;

  select net.http_post(
    url := 'https://api.github.com/repos/hydedk/the-evolution-of-bikes/actions/workflows/deploy.yml/dispatches',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || workflow_token,
      'Accept', 'application/vnd.github+json',
      'X-GitHub-Api-Version', '2022-11-28',
      'User-Agent', 'TEOB-Supabase-Cron',
      'Content-Type', 'application/json'
    ),
    body := jsonb_build_object('ref', 'main', 'inputs', jsonb_build_object('automatic', true)),
    timeout_milliseconds := 10000
  ) into queued_request;

  update teob_automation.publication_dispatches
    set request_id = queued_request
    where scheduled_at = slot;
  return jsonb_build_object('state', 'requested', 'slot', slot, 'request_id', queued_request);
end;
$function$;
revoke all on function teob_automation.dispatch_publication() from public, anon, authenticated, service_role;

-- Start disabled. Enable only after the scoped Vault credential and the
-- corresponding workflow input are deployed and verified. Reruns preserve
-- the current active state instead of silently disabling an installed job.
do $setup$
declare
  new_job bigint;
begin
  if not exists (select 1 from cron.job where jobname = 'teob-publication-workflow') then
    select cron.schedule(
      'teob-publication-workflow',
      '*/5 * * * *',
      'select teob_automation.dispatch_publication();'
    ) into new_job;
    perform cron.alter_job(new_job, active := false);
  end if;
end;
$setup$;

commit;
