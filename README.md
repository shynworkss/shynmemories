# SHYN Memories

**Your story, beautifully remembered.**  
*Capture • Create • Preserve* — Operated by **SHYN Creative Agency**, Bengaluru, India.

SHYN Memories is a reusable, mobile-first Next.js App Router + Supabase platform that powers bespoke illustrated wedding invitations (`/w/[slug]`), transitions each wedding website into a private curated digital memory album (`/w/[slug]/memories`), and provides a role-based Studio Admin (`/studio`) and Couple Portal (`/client`).

---

## Key Capabilities

1. **Mobile-First Illustrated Invitations (`/w/[slug]`)**
   - Designed for 360–430px WhatsApp mobile screens first, scaling gracefully to tablet and desktop.
   - Watercolor Invitation design system (`Cormorant Garamond` + `DM Sans`, warm parchment `#F8F0E7`, wine `#682536`, antique gold `#B4935A`, sage `#87927A`) with `prefers-reduced-motion` and a user-level **Calm Mode** toggle.
   - Live `Asia/Kolkata` countdown timer, *Our Story* timeline, reusable DB-driven celebrations (*Haldi*, *Mehendi*, *Muhurtham*, *Wedding Ceremony*, *Reception*, custom events), chronological schedule, `.ics` calendar exports, Google Maps Directions (zero API key required, plus optional Maps Embed API), WhatsApp sharing, FAQs, and Zod-validated RSVP persistence with honeypot + rate limiting + deterministic duplicate handling.

2. **Private Digital Memories Vault (`/w/[slug]/memories`)**
   - Protected by SHA-256 hashed access codes with brute-force lockouts, HMAC-signed `HttpOnly` cookies bound strictly to a single `weddingId`, or Couple/Staff authentication.
   - Clearly separated **Photographs** (responsive grid, favourites, native `<dialog>` keyboard lightbox), **Cinematic Films** (Mux adapter + fallback poster), and **Phone Portraits / Social Reels**.
   - Server-enforced download policies (`disabled`, `web_only`, `high_res`, `selected_videos`, `all_originals`) and documented hosting/retention lifecycle (`subscription_or_hosting_records` + 30-day export grace period).

3. **SHYN Studio Admin (`/studio`) & Couple Portal (`/client`)**
   - Multi-step **Create Wedding Wizard** (`/studio/weddings/new`) with slug collision validation.
   - **Publish Checklist**, theme selector, passcode rotation, and `noIndex` toggle (`/studio/weddings/[id]/settings`).
   - **Media Manager** (`/studio/weddings/[id]/media`) supporting direct signed uploads to private Supabase Storage (`wedding-media`) and the `Draft → Review → Approved → Published` workflow.
   - **Protected RSVPs & CSV Export** (`/studio/weddings/[id]/rsvps`), restricted from `media_manager` accounts.
   - **Audit Log** (`/studio/audit-log`) and **Couple Gallery Approval** (`/client/weddings/[slug]/gallery-approval`).

4. **Demo Wedding Pre-Seeded (`Riya & Sanu`)**
   - Visit `/w/riya-sanu` for the full demonstration invitation.
   - Visit `/w/riya-sanu/memories` and unlock with demo passcode `RIYASANU2026`.
   - All demo artwork is clearly labelled as sample demo material.

---

## Local Setup

### 1. Prerequisites
- Node.js 20+ (tested on Node v24.8.0)
- `pnpm` 10+

### 2. Install & Run
```bash
pnpm install
cp .env.example .env.local
pnpm run dev
```

Open [http://localhost:3000](http://localhost:3000) (or `/w/riya-sanu`).

> **Local Demo Store Note:** When Supabase environment variables are not yet filled in `.env.local`, the app runs in an explicit Local Demo Store mode (storing runtime edits/RSVPs in `.next/shyn-local-store.json`) and allows testing Studio & Couple roles from `/studio/login` and `/client/login`. Connecting Supabase automatically enables production PostgreSQL persistence, Supabase Auth, RLS, and private Storage signed URLs.

### 3. Quality Gates & Tests
```bash
pnpm run typecheck
pnpm run lint
pnpm run test
pnpm run build
```

---

## External Services & Credentials SHYN Must Configure

| Service | Env Variable(s) | Required for MVP? | Purpose |
| :--- | :--- | :--- | :--- |
| **Supabase** | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Yes (Production) | PostgreSQL database, Auth, RLS, private `wedding-media` Storage bucket |
| **Cookie Signing** | `SHYN_COOKIE_SECRET` | Yes (Production) | HMAC-SHA256 signing for private Memories guest sessions (32+ random chars) |
| **Google Maps Embed** | `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY` | Optional | Interactive map iframe (restrict to HTTP referrers). *Get Directions works without any key.* |
| **Mux Video** | `MUX_TOKEN_ID`, `MUX_TOKEN_SECRET`, `MUX_WEBHOOK_SECRET` | Optional | Adaptive HLS streaming for long cinematic wedding films |
| **Resend Email** | `RESEND_API_KEY`, `EMAIL_FROM` | Optional | Transactional RSVP confirmation emails |
| **Upstash Redis** | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Optional | Distributed rate limiting across serverless Vercel instances |

---

## Deployment Instructions (Supabase + Vercel)

1. **Create Supabase Project** and copy the Project URL, Publishable key, and Service Role key.
2. **Apply Database Migrations** in order:
   - [`supabase/migrations/202601010001_initial_schema.sql`](supabase/migrations/202601010001_initial_schema.sql)
   - [`supabase/migrations/202601010002_rls_and_storage.sql`](supabase/migrations/202601010002_rls_and_storage.sql)
   - Optional demo seed: [`supabase/seed.sql`](supabase/seed.sql)
3. **Verify Private Storage Bucket**: Confirm bucket `wedding-media` has `public = false`.
4. **Configure Auth Redirect URLs** in Supabase Auth (`https://your-domain.com/studio`, `https://your-domain.com/client`).
5. **Configure Optional Providers**: Add HTTP-referrer restrictions on `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY`, configure Mux webhook if using Mux, and verify sender domain in Resend if enabling emails.
6. **Deploy to Vercel**: Add all environment variables separately for Preview and Production, deploy preview, verify `/w/riya-sanu`, `/w/riya-sanu/memories`, and `/studio/login`, then attach your production domain (e.g. `memories.shyn.in`).

---

## Admin Quick Guide: Creating & Publishing a Wedding

1. Sign in at `/studio/login` as a **Platform Owner** or **Studio Admin**.
2. Click **New Wedding Website** (`/studio/weddings/new`) and complete the 4-step wizard (Couple & Slug → Date & Theme → Venue → Memories & RSVP).
3. Open the wedding's **Settings & Publishing** page, verify all **Publish Checklist** items pass, set a guest passcode, and click **Publish Invitation**.
4. Share `/w/[slug]` (or download the print-ready QR SVG) on WhatsApp.
5. After the wedding, upload approved photos/videos under **Media & Galleries**, invite the couple to review in `/client`, and mark approved items **Published**.

---

## Known Limitations (First Release)

- Custom theme tokens beyond **Watercolor Invitation** (`Minimal Editorial`, `Botanical / Garden`, `Dark Cinematic`, `Traditional Heritage`) store their configuration hooks in `theme_config` and `theme_key` ready for theme-specific stylesheets in future releases.
- Video playback integrates behind `src/lib/video/adapter.ts`; full Mux direct-upload token creation and webhook ingestion require `MUX_TOKEN_ID` / `MUX_TOKEN_SECRET` / `MUX_WEBHOOK_SECRET`.
- Playwright E2E tests (`pnpm run test:e2e`) require Chromium (`npx playwright install chromium`) and a built server (`pnpm run build`).
