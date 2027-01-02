# Apelsin Maid

Website, admin (`/admin`) and cleaner app (`/team`) sharing one Postgres database.

- `lib/core.js`: every business rule (bookings, conflicts, logins, time clock, money). `public/core.js` is a copy for the browser; `node preview/build.js` refreshes it.
- `lib/server.js`: database, sign-in cookies, passwords. `api/index.js`: the Vercel function.
- `node dev.js` runs it locally (setup code `orange`, throwaway database). `node test.js` runs the checks.

## Going live on Vercel
1. Add a Postgres database to the project (sets `DATABASE_URL` or `POSTGRES_URL`).
2. Set `SETUP_CODE` to a long random value. It is only used once, at `/admin`, to create the owner password.
3. Deploy, open `/admin`, set the password, add cleaners under Team.
4. Before pointing apelsinmaid.com here: keep the old site's other pages reachable (services, areas, guides, terms, privacy), move over existing customers and upcoming bookings, and bring the terms page in line with the booking policy.

Emails go out through Resend and texts through Twilio (`lib/notify.js`). Vercel starts `/api/daily` once a day for reminders and follow-ups. Settings in Vercel: `RESEND_API_KEY`, `CRON_SECRET`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM`.

Not included: charging cards.

## Orange Card

The loyalty card at `/card`. Members are in `members`, keyed by email. Stamps are never stored: `Core.cardOf` counts finished jobs with that email since they joined, plus `adjust` for corrections. The rewards are in `settings.club` (starting from `Core.CLUB`), and the last one sets how long the card is; `Core.rewardFor` says which one a booking gets. Customers sign in with an emailed code (`cardCode`, `cardIn`).

## Texts

Set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` and `TWILIO_FROM` (the number, or its `MG…` messaging service) in Vercel. Texts only go to jobs with `sms` ticked. In Twilio, point the number's incoming messages at `https://www.apelsinmaid.com/api/text-in` and calls at `https://www.apelsinmaid.com/api/call-in`: replies are emailed to the owner, and calls ring the cell phone in Settings first, then the ElevenLabs AI (`TWILIO_AUTH_TOKEN` alone is enough for calls). The AI sends what callers told it to `/api/call-lead` with `CALL_KEY`.

## Cleaners, assistants and scorecards

- **Cleaners** shows each cleaner's scorecard by month: `Core.perf` works it out from customer reviews, clock-ins and to-do lists. Notes sent from there appear in the cleaner app.
- **Team** holds virtual assistants. They sign in at `/admin` with their own login (role `va`). The server only lets them read a trimmed `state` and use `saveJob` and `finishJob`.
- **Cleaner pay** is the owner's written record of cash, Zelle and Stripe payments to cleaners (`payouts`). It never moves money. Removed payments are kept with a `removed` time and can be put back. Assistants and cleaners can't see it.
- Cleaners tap **I'm on my way**, then **I've arrived** (clocks in), then clock out. `notify.moved` emails the alert address at each step, and the times are kept on the job in `crew`.
- **How long a clean takes** comes from `Core.work` and `Core.hoursFor` (beds, baths, size, type, add-ons, crew). The numbers are under Settings. The cleaner app counts down from the job's booked length.
- `/api/check` emails the owner once when nobody has clocked in 15 minutes after the start, or when a cleaner goes over time. `.github/workflows/check.yml` calls it about every 15 minutes during the day, and so does opening the admin or the cleaner app.
