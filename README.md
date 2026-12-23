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

## Booking emails
`lib/mail.js` writes them and sends them through Resend. The customer hears back when they book, when the job is marked Booked, and when a booked job moves. Bek gets an alert for each website booking. What was sent is logged on the job. Set these in Vercel, for Production only, then redeploy:
- `RESEND_API_KEY`: switches emails on. Without it nothing is sent.
- `OWNER_EMAIL`: where alerts and customer replies go. Defaults to hello@apelsinmaid.com.
- `MAIL_FROM`: defaults to `Apelsin Maid <hello@apelsinmaid.com>`. The domain has to be verified in Resend.

Not included: charging cards, texts, reminders and follow-ups.
