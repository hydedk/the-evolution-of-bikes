# Independent publication clock

Approved by the user on 1 December 2026 after GitHub failed to create
scheduled runs. Supabase Cron starts the existing `deploy.yml` workflow;
GitHub remains responsible for checks, build, Pages deployment and live
verification. This replaces GitHub's cron trigger. Pushes and ordinary
manual workflow dispatches retain their existing behavior.

The existing Supabase project is `fmxiyfhncvhnwzwipnxu`. The private
`teob_automation` schema contains only dispatch timestamps and HTTP request
IDs. It contains no editorial calendar or article data. The job
`teob-publication-workflow` ticks every five minutes and uses
`Europe/Copenhagen` before sending requests. The original 61 daily attempts
remain: 09:15, 09:20, 09:25, 09:35, 09:50, then minutes 05, 20, 35 and 50
from 10:00 through 23:00. Winter and summer use the same local times.

The database sends `workflow_dispatch` with `automatic: true` to `main`.
That input requests a live check. A current, verified publication skips
build and deploy. A stale marker or missing due story requests recovery.
Existing `approved`, `enabled`, `publishAt`, language and public-boundary
checks remain unchanged. The database never chooses or publishes a story.

Provision only the specific migration in
`supabase/migrations/202612010001_publication_scheduler.sql`; do not run
unrelated migrations. Initial provisioning leaves the job disabled.
Execute `supabase/tests/publication_scheduler.sql` against the hosted
database before enabling it. This tests all weekdays, winter/summer and
DST boundaries and checks that application roles cannot access the job.

Store the fine-grained GitHub credential as the Vault secret
`teob_github_workflow_token`. Limit it to Actions read/write for
`hydedk/the-evolution-of-bikes`. Never commit its value or place it in a
workflow, SQL migration, log, public file or browser URL. Record its expiry
in the private operational report and renew it before that date.

After the workflow and credential are installed, enable the named job:

```sql
select cron.alter_job(jobid, active := true)
from cron.job where jobname = 'teob-publication-workflow';
```

Disable it with the same statement and `active := false`. Reapplying the
migration preserves an installed job's active state. Duplicate calls in
the same UTC minute do not create duplicate dispatch requests.

Verify an actual clock-triggered request in `cron.job_run_details`, its
request ID in `teob_automation.publication_dispatches`, and the corresponding
HTTP response in `net._http_response`. HTTP response retention is limited;
check it promptly. A queued HTTP request or a successful SQL invocation
alone does not prove a GitHub run or a publication. Follow the actual
`workflow_dispatch` run, inspect its `supabase-cron` source log, and check
the public marker and due DA/EN/DE content. A skipped build is expected
when that content is already verified live.

GitHub runner availability and deployment latency still affect visibility.
Editorial after-registration in OneDrive remains the existing manual
workflow after a newly published article is verified.
