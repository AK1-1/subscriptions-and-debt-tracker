---
description: How to rebuild the FinTracker personal finance dashboard from scratch
---

# Rebuild FinTracker Dashboard

This workflow recreates the full FinTracker personal finance application — a Next.js dashboard for tracking subscriptions, loans, credit cards, EMIs, and payments with analytics, notifications, and data management.

---

## Prerequisites

- Node.js ≥ 18
- PostgreSQL database running (local or cloud)
- A `DATABASE_URL` connection string

---

## Phase 1: Project Scaffold

// turbo
1. Initialize a Next.js project with TypeScript and Tailwind CSS:
```bash
npx -y create-next-app@latest ./ --typescript --tailwind --eslint --app --src-dir --no-import-alias --turbopack
```

// turbo
2. Install all dependencies:
```bash
npm install @prisma/client @prisma/adapter-pg pg date-fns lucide-react recharts zod next-themes nodemailer sonner class-variance-authority clsx tailwind-merge react-hook-form @hookform/resolvers radix-ui
npm install -D prisma @types/pg @types/nodemailer tsx dotenv shadcn tw-animate-css jiti
```

// turbo
3. Init Prisma and install shadcn/ui components:
```bash
npx prisma init
npx shadcn@latest init -y
npx shadcn@latest add button card dialog input label select sheet badge table tabs form sonner switch -y
```

---

## Phase 2: Database Schema

4. Write `prisma/schema.prisma` with these models (all use `@db.Decimal` for money fields, `Currency` enum, and `@@map` for snake_case table names):

**Enums**: `SubscriptionCategory` (STREAMING, SOFTWARE, CLOUD, TELECOM, INSURANCE, FITNESS, NEWS, FINANCE, GAMING, EDUCATION, OTHER), `BillingCycle` (WEEKLY, MONTHLY, QUARTERLY, HALF_YEARLY, YEARLY, CUSTOM), `Currency` (INR, USD, EUR, GBP, AED), `SubscriptionStatus` (ACTIVE, PAUSED, CANCELLED, TRIAL), `PaymentMethodType` (CREDIT_CARD, DEBIT_CARD, UPI, BANK_TRANSFER, WALLET, AUTO_DEBIT, CASH, OTHER), `LoanType` (HOME_LOAN, CAR_LOAN, PERSONAL_LOAN, EDUCATION_LOAN, GOLD_LOAN, BUSINESS_LOAN, OTHER), `InterestType` (FIXED, FLOATING, REDUCING_BALANCE), `ReferenceType` (SUBSCRIPTION, LOAN, CREDIT_CARD), `PaymentStatus` (PAID, MISSED, PARTIAL, UPCOMING), `ReminderType` (EMAIL, WHATSAPP, IN_APP), `ReminderStatus` (PENDING, SENT, DISMISSED).

**Models**:

| Model | Key Fields | Notes |
|-------|-----------|-------|
| `Subscription` | name, category, amount (Decimal 12,2), currency, billingCycle, nextDueDate, status, trialEndDate?, paymentMethod?, remindBeforeDays (default 3) | @@map("subscriptions") |
| `Loan` | name, type, lender, principalAmount (14,2), outstandingBalance (14,2), interestRate (5,2), interestType, emiAmount (12,2), tenureMonths, monthsRemaining, emiDueDate (Int), nextDueDate, autoDebit, prepaymentAllowed | @@map("loans") |
| `CreditCard` | cardName, issuer, cardLastFour (VarChar(4)), creditLimit (12,2), currentOutstanding (12,2), minimumDue (12,2), statementDate (Int), dueDate (Int), nextDueDate, interestRateApr (5,2), rewardPointsBalance, annualFee (10,2) | @@map("credit_cards") |
| `PaymentHistory` | referenceType, referenceId, amountPaid (12,2), currency, paidDate, status, lateFee (10,2) | @@map("payment_history") |
| `Reminder` | referenceType, referenceId, reminderDate, reminderType, status, message? | @@map("reminders") |

Set the Prisma client output to `../src/generated/prisma`:
```prisma
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
}
```

// turbo
5. Generate the Prisma client and push the schema:
```bash
npx prisma generate
npx prisma db push
```

---

## Phase 3: Foundation Files

6. Create `src/lib/prisma.ts` — Singleton Prisma client using `@prisma/adapter-pg` and `pg.Pool`:
```typescript
import pg from "pg"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "@/generated/prisma/client"

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

function createPrismaClient() {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
  const adapter = new PrismaPg(pool)
  return new PrismaClient({ adapter })
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient()
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma
```

7. Create `src/lib/utils.ts` with:
- `cn()` — `clsx` + `tailwind-merge`
- `formatCurrency(amount, currency = "INR")` — `Intl.NumberFormat` for INR, USD, EUR, GBP, AED
- `toNumber(value)` — safely parse Decimal/string to number

8. Create `src/lib/constants.ts` with label maps:
- `CURRENCY_SYMBOLS`, `SUBSCRIPTION_CATEGORY_LABELS`, `BILLING_CYCLE_LABELS`, `SUBSCRIPTION_STATUS_LABELS`, `LOAN_TYPE_LABELS`, `INTEREST_TYPE_LABELS`, `PAYMENT_METHOD_LABELS`, `PAYMENT_STATUS_LABELS`
- `INDIAN_CREDIT_CARD_ISSUERS` (15 banks: HDFC, ICICI, SBI, Axis, etc.)
- `INDIAN_LOAN_LENDERS` (14 lenders: SBI, HDFC Ltd, Bajaj Finserv, etc.)

9. Create Zod validators in `src/lib/validators/`:
- `subscription.ts` — create/update schemas
- `loan.ts` — create/update schemas
- `credit-card.ts` — create/update schemas
- `payment.ts` — create/update schemas
- `reminder.ts` — create/update schemas

10. Create server actions in `src/actions/`:
- `subscription-actions.ts` — createSubscription, updateSubscription, deleteSubscription
- `loan-actions.ts` — createLoan, updateLoan, deleteLoan
- `credit-card-actions.ts` — createCreditCard, updateCreditCard, deleteCreditCard
- `payment-actions.ts` — createPayment, updatePayment, deletePayment
- `reminder-actions.ts` — createReminder, updateReminder, deleteReminder
- `data-actions.ts` — exportAllData, importData, deleteAllData

Each action validates input with Zod, calls Prisma, and calls `revalidatePath()`.

11. Create REST API routes in `src/app/api/`:
- `subscriptions/route.ts` (GET, POST) + `[id]/route.ts` (GET, PUT, DELETE)
- `loans/route.ts` + `[id]/route.ts`
- `credit-cards/route.ts` + `[id]/route.ts`
- `payments/route.ts` + `[id]/route.ts`
- `reminders/route.ts` + `[id]/route.ts`

12. Create the seed file `prisma/seed.ts`:
- 5 subscriptions (Netflix, Spotify, ChatGPT, YouTube Premium, Google Workspace)
- 2 loans (SBI Home Loan, HDFC Personal Loan)
- 2 credit cards (HDFC Regalia, Amex Platinum)
- 5 payment history records
- 5 reminder records

Add to `package.json`:
```json
"prisma": { "seed": "npx tsx prisma/seed.ts" }
```

// turbo
13. Seed the database:
```bash
npx prisma db seed
```

---

## Phase 4: UI Components

14. Create `src/components/ThemeProvider.tsx` — client wrapper around `next-themes` `ThemeProvider`.

15. Create `src/components/Sidebar.tsx`:
- `Sidebar` — fixed left sidebar (hidden on mobile), 250px wide, shows navigation links with icons from lucide-react
- `MobileNav` — Sheet-based nav for small screens
- Navigation items: Dashboard (/), Subscriptions, Credit Cards, Loans, Analytics, Reminders, Settings
- Style: dark background via `bg-sidebar`, gradient logo area

16. Update `src/app/layout.tsx`:
- Import `Inter` font, `ThemeProvider`, `Sidebar`, `MobileNav`, `Toaster` (sonner)
- Wrap body with `ThemeProvider attribute="class" defaultTheme="system" enableSystem`
- Flex layout: sidebar + main content area

---

## Phase 5: Pages

17. **Dashboard** (`src/app/page.tsx`) — Server component:
- Fetch all subs/loans/cards/payments via Prisma
- 4 stat cards: Monthly Outflow, Active Subscriptions, Loan Outstanding, Credit Utilization (with progress bar)
- Upcoming Payments list (next 30 days, sorted by date, color-coded urgency dots)
- Recent Activity feed (last 10 payments)
- Quick Links to Subscriptions, Credit Cards, Loans

18. **Subscriptions** (`src/app/subscriptions/page.tsx` + `src/components/subscriptions/SubscriptionsList.tsx`):
- Server page fetches and serializes data
- Client component with: summary cards (active count, monthly/yearly cost), search + filter (name, category, status), card-based list with hover-reveal edit/delete, add/edit dialog, delete confirmation, trial tracker

19. **Credit Cards** (`src/app/credit-cards/page.tsx` + `src/components/credit-cards/CreditCardsList.tsx`):
- Gradient card headers, utilization progress bars (green < 30%, amber < 70%, red ≥ 70%), reward points, CRUD dialogs, pre-populated Indian issuers dropdown

20. **Loans** (`src/app/loans/page.tsx` + `src/components/loans/LoansList.tsx`):
- Gradient progress bars for repayment, EMI details, CRUD dialogs, link to EMI Calculator

21. **EMI Calculator** (`src/app/loans/calculator/page.tsx`) — Client component:
- Inputs: Principal, Rate, Tenure
- Output: EMI amount, Total Interest, Total Payment
- Visual: Principal vs Interest breakdown bar
- Prepayment Simulator (toggle via Switch): monthly extra + lump-sum inputs, shows interest saved & time saved
- Amortization schedule table (expand/collapse)
- Formula: `EMI = P × r × (1+r)^n / ((1+r)^n - 1)`

22. **Analytics** (`src/app/analytics/page.tsx` + `src/components/analytics/AnalyticsCharts.tsx`):
- Server page computes category breakdown, outflow split, monthly projections
- Client component renders: Category Pie Chart, Outflow Donut Chart, 12-Month Stacked Bar Chart (all Recharts)
- Custom tooltips with `formatCurrency`

23. **Reminders** (`src/app/reminders/page.tsx` + `src/components/reminders/ReminderActions.tsx`):
- 4 summary cards (Overdue, Due Soon, This Week, Later)
- Payment list grouped by urgency, color-coded backgrounds
- WhatsApp click-to-send button (wa.me URL with pre-filled text) on each item
- "Send Email Summary" button (triggers `/api/cron/daily`)

24. **Settings** (`src/app/settings/page.tsx`) — Client component:
- Theme toggle (Light/Dark/System) with visual cards
- Notification email config
- Data Export (JSON download via exportAllData server action)
- Data Import (file picker → importData server action)
- Danger Zone: deleteAllData with double-click confirmation

---

## Phase 6: Email & Cron

25. Create `src/lib/email.ts`:
- Nodemailer transporter (auto-detects SMTP from env vars, falls back to Ethereal)
- `sendDailySummaryEmail(to, items, totalDue)` — sends HTML email with gradient header, overdue alert, payment table with urgency badges

26. Create `src/app/api/cron/daily/route.ts`:
- GET handler, optional `CRON_SECRET` token auth
- Queries payments due within 7 days
- Calls `sendDailySummaryEmail`

27. Create `src/lib/currency.ts`:
- Fetches rates from `open.er-api.com` (free, no key)
- 24h in-memory cache + Next.js ISR revalidation
- Fallback rates for offline use
- `convertToINR()`, `convertAmount()` functions

---

## Phase 7: Environment Variables

28. Create `.env` with:
```env
DATABASE_URL=postgresql://user:pass@localhost:5432/fintracker

# Optional: Real SMTP (defaults to Ethereal for testing)
# SMTP_HOST=smtp.gmail.com
# SMTP_PORT=587
# SMTP_USER=you@gmail.com
# SMTP_PASS=your-app-password
# SMTP_FROM="Finance Tracker <you@gmail.com>"
# NOTIFICATION_EMAIL=you@gmail.com
# CRON_SECRET=your-secret-token
```

---

## Quick Start (after rebuild)

// turbo-all

```bash
npx prisma generate
npx prisma db push
npx prisma db seed
npm run dev
```

Open `http://localhost:3000`.

---

## File Structure Reference

```
src/
├── actions/
│   ├── credit-card-actions.ts
│   ├── data-actions.ts
│   ├── loan-actions.ts
│   ├── payment-actions.ts
│   ├── reminder-actions.ts
│   └── subscription-actions.ts
├── app/
│   ├── analytics/page.tsx
│   ├── api/
│   │   ├── credit-cards/[id]/route.ts + route.ts
│   │   ├── cron/daily/route.ts
│   │   ├── loans/[id]/route.ts + route.ts
│   │   ├── payments/[id]/route.ts + route.ts
│   │   ├── reminders/[id]/route.ts + route.ts
│   │   └── subscriptions/[id]/route.ts + route.ts
│   ├── credit-cards/page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   ├── loans/calculator/page.tsx + page.tsx
│   ├── page.tsx (Dashboard)
│   ├── reminders/page.tsx
│   ├── settings/page.tsx
│   └── subscriptions/page.tsx
├── components/
│   ├── Sidebar.tsx
│   ├── ThemeProvider.tsx
│   ├── analytics/AnalyticsCharts.tsx
│   ├── credit-cards/CreditCardsList.tsx
│   ├── loans/LoansList.tsx
│   ├── reminders/ReminderActions.tsx
│   ├── subscriptions/SubscriptionsList.tsx
│   └── ui/ (shadcn components)
├── lib/
│   ├── constants.ts
│   ├── currency.ts
│   ├── email.ts
│   ├── prisma.ts
│   ├── utils.ts
│   └── validators/ (5 Zod schemas)
└── generated/prisma/ (auto-generated)

prisma/
├── schema.prisma
└── seed.ts
```

---

## Design Principles

- **Color palette**: Indigo/purple gradients for primary, emerald for success, amber for warnings, red for danger
- **Card-based layouts**: Every section uses `rounded-xl border bg-card shadow-sm`
- **Urgency indicators**: Red (overdue), amber (due ≤ 3d), emerald (upcoming), color-coded dots and backgrounds
- **Utilization bars**: Green < 30%, amber < 70%, red ≥ 70%
- **Hover-reveal actions**: Edit/delete buttons appear on card hover
- **Indian-first**: INR default, Indian bank issuers, Indian lender names, `en-IN` number formatting
- **Dark mode**: Full support via `next-themes` + Tailwind `dark:` variants
