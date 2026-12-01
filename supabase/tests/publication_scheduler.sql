-- Read-only hosted assertions. No dispatches or application data are written.
with cases(moment,expected) as (values
  ('2027-01-03T08:14:59Z'::timestamptz,false),
  ('2027-01-03T08:15:00Z'::timestamptz,true),
  ('2027-01-03T08:20:00Z'::timestamptz,true),
  ('2027-01-03T08:25:00Z'::timestamptz,true),
  ('2027-01-03T08:30:00Z'::timestamptz,false),
  ('2027-01-03T08:35:00Z'::timestamptz,true),
  ('2027-01-03T08:50:00Z'::timestamptz,true),
  ('2027-01-03T09:00:00Z'::timestamptz,false),
  ('2027-01-03T09:05:00Z'::timestamptz,true),
  ('2027-01-03T22:50:00Z'::timestamptz,true),
  ('2027-01-03T22:55:00Z'::timestamptz,false),
  ('2027-01-03T23:05:00Z'::timestamptz,false),
  ('2027-07-03T07:15:00Z'::timestamptz,true),
  ('2027-07-03T06:15:00Z'::timestamptz,false),
  ('2027-07-03T21:50:00Z'::timestamptz,true),
  ('2027-07-03T22:05:00Z'::timestamptz,false),
  ('2027-03-28T07:15:00Z'::timestamptz,true),
  ('2027-10-31T08:15:00Z'::timestamptz,true)
), minutes as (
  select generate_series('2027-01-01T00:00:00+01'::timestamptz,'2027-01-07T23:59:00+01'::timestamptz,interval '1 minute') as moment
  union all
  select generate_series('2027-07-01T00:00:00+02'::timestamptz,'2027-07-07T23:59:00+02'::timestamptz,interval '1 minute')
), days as (
  select (moment at time zone 'Europe/Copenhagen')::date as day,count(*) as attempts
  from minutes where teob_automation.is_publication_slot(moment) group by day
), roles as (
  select unnest(array['anon','authenticated','service_role']) as role_name
), coverage as (
  select count(*) as days_checked from days
), failures as (
  select count(*) as n from cases
    where teob_automation.is_publication_slot(moment) is distinct from expected
  union all select count(*) from days where attempts <> 61
  union all select count(*) from coverage where days_checked <> 14
  union all select count(*) from roles
    where has_schema_privilege(role_name,'teob_automation','USAGE')
      or has_function_privilege(role_name,'teob_automation.dispatch_publication()','EXECUTE')
      or has_table_privilege(role_name,'teob_automation.publication_dispatches','SELECT')
), total as (
  select sum(n) as failed_checks from failures
)
select case when failed_checks=0
  then 'Scheduler timing, every weekday, winter/summer, DST and private access checks passed'
  else (1/(0*failed_checks))::text
end as result from total;
