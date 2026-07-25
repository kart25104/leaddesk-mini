# LeadDesk Mini

> A lead-capture landing page with a secure admin inbox — built for the Digital Heroes Full Stack Development internship task.

**Live demo →** _add your deployed URL here_
**Admin login →** `admin@leaddesk.dev` / `admin1234`

## Features

- Public landing page with a lead form (name, email, budget range, message)
- Client-side and server-side validation (shared Zod schema, so both sides reject the same bad input)
- Leads persisted in PostgreSQL via Prisma
- Admin inbox at `/admin`: search by name/email, filter by status, inline status change (New / Contacted / Closed)
- Real authentication for the admin area via NextAuth (credentials + hashed password), not a hardcoded string
- Loading, empty, and error states on the admin list

## Tech stack

Next.js (App Router) · TypeScript · PostgreSQL (Prisma) · Tailwind CSS · NextAuth (Auth.js) · Zod

## Quick start

```bash
git clone <your-repo-url> && cd leaddesk-mini
cp .env.example .env   # then fill in DATABASE_URL and AUTH_SECRET
npm install
npx prisma migrate dev --name init
npm run db:seed         # creates the demo admin
npm run dev              # http://localhost:3000
```

## Environment variables

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | Postgres connection string (Neon or Supabase free tier both work) |
| `AUTH_SECRET` | Session signing secret — generate with `openssl rand -base64 32` |

## Data model

Two tables:

- **`Lead`** — `name`, `email`, `budgetRange` (enum), `message`, `status` (`NEW` / `CONTACTED` / `CLOSED`), timestamps. This is the only table the public form writes to.
- **`Admin`** — `email`, `passwordHash`. A separate table from `Lead` on purpose: admins are not customers, and keeping them in different tables means a bug in the public form can never accidentally expose or modify admin credentials.

## Auth approach

The admin area uses NextAuth (Auth.js) with a Credentials provider rather than a hand-rolled login:

- Passwords are hashed with bcrypt (cost factor 12) before being stored — never stored or compared in plaintext.
- Sessions are JWT-based, stored in an httpOnly cookie set by NextAuth, so client-side JavaScript can never read the session token.
- `middleware.ts` checks the session server-side on every request to `/admin` and `/admin/login`, and redirects unauthenticated requests before any page code runs — so there's no way to reach the admin UI by guessing a URL.
- The lead-submission endpoint (`/api/leads`) intentionally has **no** auth check — it's the public form. Every other API route under `/api/admin/*` re-checks the session server-side, independent of middleware, so an API call can't bypass auth even if middleware is ever misconfigured.

## Design decisions

1. **Separate `Admin` and `Lead` tables** instead of a single `User` table with a role flag — simpler to reason about who can do what, and it's not worth a shared-user abstraction for a two-actor system this small.
2. **JWT sessions over database sessions** — no session table to manage for a single-admin use case, and it keeps the free-tier Postgres connection count low.
3. **Debounced search server-side** rather than client-side array filtering — the admin list is designed to scale past what fits in one response without a rewrite.

## Testing

Not included in this MVP — noted here rather than left silent. Given more time, the priority would be: (1) an integration test on the `/api/leads` POST route covering valid input, missing fields, and invalid email; (2) a test on `/api/admin/leads/[id]` PATCH confirming an unauthenticated request is rejected.

## Roadmap

- [ ] Email notification to admin when a new lead arrives
- [ ] Pagination on the admin list past 100 leads
- [ ] Automated tests for the two API routes above

## AI usage

<!-- Personalize this paragraph before submitting — see the note below. -->
