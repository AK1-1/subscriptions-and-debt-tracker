# FinTracker — Personal Finance Dashboard

A full-stack personal finance tracker for managing subscriptions, loans, credit cards, and EMI payments in one unified dashboard. Indian-first design with INR defaults, Indian bank issuers, and `en-IN` number formatting.

Built with [Claude Code](https://claude.ai/claude-code).

<!-- Add a screenshot here: ![Dashboard](./docs/screenshot.png) -->

## Features

- **Dashboard** — Monthly outflow, active subscriptions, loan outstanding, credit utilization at a glance
- **Subscriptions** — Track recurring payments with category filters, trial tracking, and billing cycle management
- **Credit Cards** — Utilization progress bars, reward points, statement/due date tracking with Indian issuer presets
- **Loans** — EMI tracking, repayment progress, auto-debit and prepayment flags
- **EMI Calculator** — Calculate EMIs with a prepayment simulator that shows interest saved and time saved
- **Analytics** — Category pie chart, outflow donut chart, and 12-month stacked bar projections (Recharts)
- **Reminders** — Urgency-grouped payment reminders with WhatsApp click-to-send and email summaries
- **Settings** — Dark/light/system theme, JSON data export/import, danger zone for data reset

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript |
| Database | PostgreSQL 16 (Docker) |
| ORM | Prisma 7 (ESM, pg adapter) |
| UI | Tailwind CSS v4 + shadcn/ui |
| Validation | Zod 4 |
| Charts | Recharts 3 |
| Dates | date-fns 4 |
| Email | Nodemailer |
| Theme | next-themes |

## Quick Start

### Prerequisites

- Node.js ≥ 18
- Docker Desktop (for PostgreSQL)
- Git

### Setup

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/subscriptions-and-debt-tracker.git
cd subscriptions-and-debt-tracker

# Install dependencies
npm install

# Start PostgreSQL
docker compose up -d

# Set up environment
cp .env.example .env
# Edit .env with your database credentials (match docker-compose.yml)

# Generate Prisma client and push schema
npx prisma generate
npx prisma db push

# Seed the database
npx prisma db seed

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
src/
├── actions/          # Server actions (CRUD mutations)
├── app/
│   ├── api/          # REST route handlers (reads)
│   ├── analytics/    # Analytics page
│   ├── credit-cards/ # Credit cards page
│   ├── loans/        # Loans + EMI calculator
│   ├── reminders/    # Reminders page
│   ├── settings/     # Settings page
│   └── subscriptions/# Subscriptions page
├── components/       # React components + shadcn/ui
├── lib/              # Prisma client, utils, validators, constants
└── generated/prisma/ # Auto-generated Prisma client (gitignored)

prisma/
├── schema.prisma     # 5 models, 12 enums
└── seed.ts           # Sample data

.agent/workflows/
└── rebuild-fintracker.md  # Full rebuild blueprint (see below)
```

## Rebuild Blueprint

The entire app is documented as a **7-phase rebuild blueprint** in [`.agent/workflows/rebuild-fintracker.md`](.agent/workflows/rebuild-fintracker.md). This single file contains everything needed to recreate the app from an empty directory — database schema, components, pages, design principles, and file structure.

Use it to:
- Learn full-stack development by building a real project
- Study production-grade Next.js + Prisma architecture
- Let an AI coding agent rebuild the entire app from scratch

## License

[MIT](LICENSE)
