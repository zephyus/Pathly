# Pathly Pilot Setup

## 1. Prerequisites

- Node.js 20+
- A Supabase project
- Optional: Resend account for transactional email

## 2. Environment

Copy `.env.local.example` to `.env.local`.

For demo mode:

```bash
NEXT_PUBLIC_APP_MODE=demo
```

For live mode:

```bash
NEXT_PUBLIC_APP_MODE=live
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

## 3. Database

1. Open Supabase SQL Editor.
2. Run [`supabase/schema.sql`](C:/Users/j9902/Desktop/把未來_從想像帶到現場/pathly/supabase/schema.sql).
3. Run [`supabase/seed.sql`](C:/Users/j9902/Desktop/把未來_從想像帶到現場/pathly/supabase/seed.sql) after creating matching auth users or replacing the sample UUIDs.

## 4. Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## 5. Pilot checklist

- Teacher can create a visit request.
- Artisan can confirm or reject.
- Parent can approve or decline consent.
- Student can submit a reflection only after completion.
- Staff admin can review artisan verification status and export metrics.

## 6. Recommended pilot accounts

- `teacher.demo@pathly.local`
- `parent.demo@pathly.local`
- `student.demo@pathly.local`
- `ops.demo@pathly.local`

In demo mode, these are simulated through Demo Access and do not require passwords.
