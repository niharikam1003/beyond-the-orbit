# Astronaut narration

Complete Reading uses browser speech and GET. AI Overview requires a visitor to select the mode and press Play. The POST accepts only an allowed planet query and zero body bytes. It reads the public singleton with the publishable key and no session. English text is split into captions. Only complete sentences fitting a conservative UTF-8 byte allowance go into the overview, so long sections may omit details.

## Deployment

The existing project already has the private ledger and counter patch. Do not rerun installation or the empty-ledger SQL fixture. The approved Origin generation is complete. Never repeat that test automatically.

For cache-only production playback, open the existing Vercel project and select Settings ? Environment Variables ? Production. Set NARRATION_SUPABASE_SECRET to a server-only Supabase secret key (sb_secret format) marked sensitive. Keep both NARRATION_ENABLED and NARRATION_PRODUCTION_VERIFIED false. Preserve the public Supabase variables. The model and limits default to the values in .env.example. No OpenAI key is required to read cached overviews. Redeploy the current main commit after configuration.

Keep public generation disabled until separate owner approval and production checks of rate limits, forwarding headers, model availability, pricing and ledger totals. The model cutoff is 2027-01-14 UTC. Changing model requires pricing and allowlist review.

## Accounting

Use the Supabase SQL editor as an authorized database owner.

```sql
select * from orbit_private.stats;
select state, count(*), sum(actual_i) as reported_input, sum(actual_o) as reported_output,
       sum(tokens) as charged_or_reserved_tokens, sum(nusd)/1e9 as estimated_or_reserved_usd
from orbit_private.calls group by state;
```

Each ticket records a reserved attempt. Pending and uncertain failures count at the full amount. Investigate them manually against provider usage. Do not delete ledger rows or reset totals. A failed version remains blocked. Rate denials count as blocked before cache lookup. Invalid requests, empty sections and storage outages do not write metrics. Shared-key usage elsewhere is outside this ledger.

## Local tests

Use Node with TypeScript from this project, @electric-sql/pglite and playwright-core available on NODE_PATH, and Chrome installed. Run node tests/narration.cjs for isolated SQL tests. Run node tests/journey.cjs with ORBIT_URL set to the local production preview, generation disabled and no privileged database credential. Speech events are simulated. Never point the browser test at a paid-enabled endpoint.

Run node tests/origin-cache.cjs only on the loopback preview on port 3014 with generation forced off, the Supabase server secret configured and Origin already cached. This test uses native Chrome speech.
