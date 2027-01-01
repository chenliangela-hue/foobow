# Foobow Deployment

## Web (prototype site)

- Host: Vercel, team `chenangela-s-projects` (`team_AqCSnEbzhqzfRQ6rdvKOEgCd`), project `foobow` (`prj_SaxS3F8THrSBX0g4qgy33FsXsR08`).
- Deployed artifact: the static clickable prototype in `prototype/`.
- Live URL: <https://foobow.vercel.app> (production alias).
- Custom domains `foobow.com` and `www.foobow.com` are attached to the project but remain parked at Namecheap until DNS is updated (see below).

## Domain DNS (action required at Namecheap)

The domain uses Namecheap default nameservers (`dns1/dns2.registrar-servers.com`). In the Namecheap Advanced DNS panel for `foobow.com`, replace the parking records with:

| Host | Type | Value |
| --- | --- | --- |
| `@` | A | `216.198.79.1` |
| `@` | A | `64.29.17.1` |
| `www` | CNAME | `061d7d7761ff16cc.vercel-dns-017.com.` |

Delete the existing parking A/CNAME records (`162.255.119.222`, `parkingpage.namecheap.com`). Vercel issues TLS certificates automatically once DNS propagates.

## CI/CD (automatic)

Deployment is fully automated through **Vercel's native Git integration** — no GitHub secrets required:

- The `foobow` Vercel project is linked to `chenliangela-hue/foobow`.
- Production branch: `main`. Root directory: `prototype`.
- **Every push to `main` deploys to production automatically**, and pull requests get preview deployments.

GitHub Actions (`.github/workflows/ci.yml`) runs the quality gates in parallel — `verify` (unit/content/API/mobile-typecheck/security/browser), `api-db-smoke` (schema + seeds + DB write paths on a fresh Postgres), and `visual-regression`. Vercel deploys independently, so a red build does not block the deploy; check CI before relying on a release.

To change the linked repository or branch, use the Vercel dashboard (Project → Settings → Git) or the API.

## Manual deploy

From `prototype/` (the directory is linked via `prototype/.vercel/`, which is gitignored):

```bash
npx vercel@latest deploy --prod --yes --token "$VERCEL_TOKEN" --scope team_AqCSnEbzhqzfRQ6rdvKOEgCd
```

## API and database

- The backend targets container or serverless hosting (`apps/api`), runnable via `npm --prefix apps/api run start:nest` or `npm --prefix apps/api run start:native`.
- Supabase production project `uukmupcmesqsfrymidtf` has been provisioned with applied migrations (`0001_initial.sql`, `0002_focus_sessions.sql`, `0003_media_and_commerce.sql`), reference seeds, and storage buckets (`public-assets`, `user-uploads`, `ai-generated`). On 28 December 2026 its address no longer existed, so it must be restored or replaced before anything can use it.
- When running in cloud-connected mode, configure `DATABASE_URL` with the Supabase pooler connection string. When running locally without cloud secrets, the API gracefully falls back to deterministic in-memory fixtures or local Docker Postgres (`localhost:55432`).

## The count behind "A lake of lamps"

The page works without this: it then shows only the visitor's own lamp and says that the far side of the lake cannot be seen. To count real people:

1. Create a Supabase project with the Data API on. New tables need not be exposed automatically: the script grants the one function itself. Open the SQL editor, paste `database/migrations/0004_lake_of_lamps.sql` and run it once. It does not depend on the other migrations.
2. In Vercel, open the project, then Settings, then Environment Variables. Add `SUPABASE_URL` (`https://<project>.supabase.co`) and `SUPABASE_PUBLISHABLE_KEY` (the publishable key from Supabase, never the secret or service key). Choose Production and Preview.
3. Redeploy. `/api/lake` then answers `{"others":0}` instead of status 503.

Only the function on the web host uses the key. Do not put it into a page. Run `0005_lock_tables.sql` as well: without it the tables from migrations 0001 to 0003 have no row level security, and anybody holding the key could open them. To switch the count off, remove the two settings and redeploy.

A free Supabase project pauses after a time without use. The page then falls back to the single lamp by itself.

## Accounts

Accounts are closed until all four settings below are there. Closed means: `/api/account` answers `{"open":false}`, the Account page says that accounts are not open yet, and nothing reaches the database.

**Before opening** (decided on 28 December 2026):

- A lawyer has checked the text in `prototype/terms/words.mjs`, including mainland China. Fill in `RESPONSIBLE` and `COUNTRY` there. If the meaning changes, change the day in `words.mjs` and in `prototype/api/account.mjs`; a test compares them.
- The Supabase project is on the paid plan, so that it does not fall asleep and has daily backups.
- The owner has said yes.

**Setting up:**

1. Supabase, SQL editor: run `0004_lake_of_lamps.sql`, `0005_lock_tables.sql` and `0006_accounts.sql`, once each, in this order. If the project holds the older tables 0001 to 0003, run 0005 after them.
2. Resend: add the domain, set the DNS records it shows, create a key that may only send. Turn off tracking of opens and clicks.
3. Supabase, Authentication, Emails, SMTP: switch on custom SMTP with Resend's data and the sender, for example `lamps@` the domain. The built-in sender only writes to the project's own team, a few times an hour.
4. Supabase, Authentication, Emails, Templates: paste `docs/email/sign-in-code.html` into **Magic link** and into **Confirm sign up**, with the subject line that stands in the file. Without this the email holds a link instead of six numbers.
5. Supabase, Authentication, Providers, Email: code length 6, valid for 600 seconds. Leave the other providers off.
6. Supabase, Authentication, Rate limits: raise the emails per hour to what is expected (Supabase starts with 30 after custom SMTP is on). The limits per network address count all visitors together, because Supabase only sees the web host; raise the ones for sign-in and for token refreshes as well.
7. Vercel, Environment Variables: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `ACCOUNTS_CONTACT` (an address people can write to; it is shown to them) and, last, `ACCOUNTS_OPEN` with the value `yes`. Try it in Preview first. No secret or service key is needed anywhere.
8. Redeploy, sign in with an address of your own, keep a visit, open the album on a second device, delete the account.

**Closing again:** set `ACCOUNTS_OPEN` to `no` and redeploy. Nothing is lost; albums stay on people's devices. Somebody who asks for deletion meanwhile can be removed in Supabase, Authentication, Users: the rest goes with it.

## Picture cards

Shared cards ("Cards over the water" and "My cards") are closed until accounts are open and `CARDS_OPEN` is `yes`. Closed means: `/api/cards` answers `{"open":false}`, and no menu names the two pages.

**Before opening:** the lawyer has said which rules for posting apply, including mainland China, and has read "Cards you share" in `prototype/terms/words.mjs`. Decide who looks at reports, and how often. The owner has said yes.

**Setting up:** run `0007_picture_cards.sql` once in the SQL editor of Supabase, set `CARDS_OPEN` to `yes` in Vercel (first in Preview), redeploy, hang up a card, look at it without an account, take it back.

**The switch.** In the SQL editor of Supabase. It works at once for everybody, without a release:

```sql
select cards_switch(false);   -- nobody sees any card or can hang one up; people can still take theirs back
select cards_switch(true);
```

Use the switch, not `CARDS_OPEN`, for a pause. With `CARDS_OPEN` off people cannot reach their own cards either.

**Reports.** Three different people reporting a card set it aside by themselves; the person who hung it up reads that under "My cards". Look at the list, most urgent first, then decide:

```sql
select * from cards_to_look_at;
select card_decide('<id>', true);    -- it is fine: shown again, and reports no longer set it aside
select card_decide('<id>', false);   -- taken down for good
```

People without an account report by email to `ACCOUNTS_CONTACT`. Nobody can type into a card, so a report is most likely about somebody hanging up many cards or about a scene that hurts in a certain moment.

## Staying inside the free plan

Checked on 1 January 2027, after the 10 GB of included Deployment Storage had been used up. Every push publishes a whole copy of `prototype/`, and every copy that is kept counts.

- `prototype/.vercelignore` leaves the heavy originals of the old pictures out of every upload: 51 MiB instead of 112. The originals stay in the project, because the phone app and the picture store use them. Pages use the `.webp` files beside them, and `tests/upload-size.test.mjs` fails if a page names a picture that is not uploaded or if a copy grows past 60 MiB. To check a change, read the preview's build log: it must say `Removed 31 ignored files` or more.
- Preview copies are deleted after 7 days, live versions after 30 (Settings, Build and Deployment, Deployment Retention Policy). Vercel always keeps the last three live versions and the newest preview of an open pull request.
- Push a finished feature once. Close pull requests that are no longer needed, because each one keeps its preview.
- `www.foobow.com` forwards to `foobow.com` (308). Visits are kept in the browser per address, so there must be only one.
