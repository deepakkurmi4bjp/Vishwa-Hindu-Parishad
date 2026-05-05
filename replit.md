# VHP Bajrang Dal Membership Card System

## Overview

Full-stack digital membership card management system for "Vishwa Hindu Parishad Bajrang Dal Khand Taradehi". Members get digital ID cards with QR codes for tamper-proof verification.

## Stack

- **Monorepo**: pnpm workspaces, TypeScript 5.9
- **Frontend**: React + Vite (`artifacts/vhp-cards`, port 23425, path `/`)
- **API**: Express 5 (`artifacts/api-server`, port 8080, path `/api`)
- **Database**: PostgreSQL + Drizzle ORM (`lib/db`)
- **API codegen**: Orval from OpenAPI spec (`lib/api-spec` → `lib/api-client-react`)
- **Validation**: Zod v4, drizzle-zod

## Features

- **Member Cards** — photo, name, address, mobile, membership number, QR code, dual logos (VHP left, Bajrang Dal right)
- **Photo Upload** — PNG/JPG/WebP up to 20MB, auto-compressed to 400×500px JPEG for card display
- **QR Code** — generated server-side, encodes verify URL `/?id=...&hash=...`
- **Tamper-proof Hash** — MD5 hash of `id+membershipNumber`, verified on scan
- **Verify Page** — public page at `/`, scans record IP/user-agent in `scan_events` table
- **Admin Panel** — password-protected at `/admin` (password: `vhp2024`), CRUD members, toggle Active/Suspended, scan history
- **Analytics** — dashboard shows total/active/suspended members, total scans, scans today, recent activity

## Key Commands

- `pnpm run typecheck` — full typecheck
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API client hooks
- `pnpm --filter @workspace/db exec drizzle-kit push` — push DB schema changes (dev)

## DB Schema

- `members` — id (uuid), name, address, mobile, membership_number (unique), designation (nullable), workplace (nullable), photo_url (base64 JPEG), status (active/suspended), hash, qr_data (base64 PNG), created_at, updated_at
- `scan_events` — id, member_id, member_name, ip_address, user_agent, valid (bool), scanned_at

## Important Files

- `artifacts/vhp-cards/src/App.tsx` — routing (location.startsWith('/admin') → AdminSection)
- `artifacts/vhp-cards/src/pages/admin/login.tsx` — admin login, password = `vhp2024`, uses sessionStorage
- `artifacts/vhp-cards/src/components/photo-upload.tsx` — file upload with canvas compression
- `artifacts/vhp-cards/src/components/member-card.tsx` — digital ID card component
- `artifacts/vhp-cards/src/pages/verify.tsx` — public QR verify page
- `artifacts/api-server/src/routes/members.ts` — CRUD + verify endpoint
- `artifacts/api-server/src/lib/hash.ts` — MD5-based tamper detection
- `artifacts/api-server/src/lib/qr.ts` — QR code generation (qrcode library)
- `attached_assets/images_(6)_(5)_*.jpeg` — VHP logo
- `attached_assets/images_(6)_(6)_*.jpeg` — Bajrang Dal logo

## Admin Login

Password: `vhp2024` (stored in `artifacts/vhp-cards/src/pages/admin/login.tsx` as `ADMIN_PIN`)
To change: update `ADMIN_PIN` constant in that file.

## Routing

- `/` — Public verify page (shows welcome screen or member card based on `?id=&hash=` params)
- `/admin` — Dashboard (password protected)
- `/admin/members/new` — Add member
- `/admin/members/:id` — Member detail / edit / print card
- `/api/*` — Express API server
