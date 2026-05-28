# Pathly Ops Runbook

## App modes

- `demo`: local-only showcase mode backed by browser storage
- `live`: Supabase-backed pilot mode

## Deploy target

- Frontend: Vercel
- Data/Auth: Supabase
- Email: Resend

## Pre-deploy checks

Run all of these before promoting:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Operational checks

After deployment verify:

1. `/map` loads approved artisans.
2. `/auth/login` authenticates against Supabase.
3. `/dashboard/visits` can create a visit request.
4. `/dashboard/inbox` can confirm the request.
5. `/consent/[participantId]` updates consent status.
6. `/student/reviews` blocks unfinished visits and accepts completed reflections.
7. `/admin` can export aggregate metrics.

## Incident notes

- If live APIs return `503`, check `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
- If consent or booking counts drift, inspect `time_slots.booked_count` against linked `bookings` and `visit_requests`.
- If emails do not send, verify `RESEND_API_KEY` and `RESEND_FROM_EMAIL`.

## Recovery

- Demo mode issues: clear browser localStorage or use the reset action in the dashboard.
- Live mode data issues: inspect `notification_events`, `activity_logs`, `visit_requests`, `consent_records`, and `time_slots` first; they reveal most workflow drift.

## Print/export

- Teacher exports are CSV from the visit list.
- Staff admin exports are CSV plus the printable summary block on `/admin`.
