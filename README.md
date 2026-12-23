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

## Automatic messages
`lib/notify.js` writes and sends them. A website booking gets a thank-you by email and, if they ticked the box, by text, and Bek gets an alert. Marking a job Booked, or moving a booked one, emails the customer the details. Set these in Vercel for Production, then redeploy:
- Email: `RESEND_API_KEY`, and `EMAIL_FROM` if it isn't contact@apelsinmaid.com. The domain has to be verified in Resend.
- Texts: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM`.
- The alert address is in the admin, under Settings.

Not included: charging cards, reminders and follow-ups.
