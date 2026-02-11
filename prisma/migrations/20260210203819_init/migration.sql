-- CreateEnum
CREATE TYPE "SubscriptionCategory" AS ENUM ('STREAMING', 'SOFTWARE', 'CLOUD', 'TELECOM', 'INSURANCE', 'FITNESS', 'NEWS', 'FINANCE', 'GAMING', 'EDUCATION', 'OTHER');

-- CreateEnum
CREATE TYPE "BillingCycle" AS ENUM ('WEEKLY', 'MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'YEARLY', 'CUSTOM');

-- CreateEnum
CREATE TYPE "Currency" AS ENUM ('INR', 'USD', 'EUR', 'GBP', 'AED');

-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('ACTIVE', 'PAUSED', 'CANCELLED', 'TRIAL');

-- CreateEnum
CREATE TYPE "PaymentMethodType" AS ENUM ('CREDIT_CARD', 'DEBIT_CARD', 'UPI', 'BANK_TRANSFER', 'WALLET', 'AUTO_DEBIT', 'CASH', 'OTHER');

-- CreateEnum
CREATE TYPE "LoanType" AS ENUM ('HOME_LOAN', 'CAR_LOAN', 'PERSONAL_LOAN', 'EDUCATION_LOAN', 'GOLD_LOAN', 'BUSINESS_LOAN', 'OTHER');

-- CreateEnum
CREATE TYPE "InterestType" AS ENUM ('FIXED', 'FLOATING', 'REDUCING_BALANCE');

-- CreateEnum
CREATE TYPE "ReferenceType" AS ENUM ('SUBSCRIPTION', 'LOAN', 'CREDIT_CARD');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PAID', 'MISSED', 'PARTIAL', 'UPCOMING');

-- CreateEnum
CREATE TYPE "ReminderType" AS ENUM ('EMAIL', 'WHATSAPP', 'IN_APP');

-- CreateEnum
CREATE TYPE "ReminderStatus" AS ENUM ('PENDING', 'SENT', 'DISMISSED');

-- CreateTable
CREATE TABLE "subscriptions" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "SubscriptionCategory" NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "currency" "Currency" NOT NULL DEFAULT 'INR',
    "billing_cycle" "BillingCycle" NOT NULL,
    "custom_cycle_days" INTEGER,
    "next_due_date" DATE NOT NULL,
    "auto_renew" BOOLEAN NOT NULL DEFAULT true,
    "payment_method" "PaymentMethodType",
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'ACTIVE',
    "trial_end_date" DATE,
    "notes" TEXT,
    "logo_url" TEXT,
    "remind_before_days" INTEGER NOT NULL DEFAULT 3,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "loans" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "LoanType" NOT NULL,
    "lender" TEXT NOT NULL,
    "principal_amount" DECIMAL(14,2) NOT NULL,
    "outstanding_balance" DECIMAL(14,2) NOT NULL,
    "interest_rate" DECIMAL(5,2) NOT NULL,
    "interest_type" "InterestType" NOT NULL,
    "emi_amount" DECIMAL(12,2) NOT NULL,
    "tenure_months" INTEGER NOT NULL,
    "months_remaining" INTEGER NOT NULL,
    "emi_due_date" INTEGER NOT NULL,
    "next_due_date" DATE NOT NULL,
    "currency" "Currency" NOT NULL DEFAULT 'INR',
    "payment_method" "PaymentMethodType",
    "auto_debit" BOOLEAN NOT NULL DEFAULT false,
    "prepayment_allowed" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "remind_before_days" INTEGER NOT NULL DEFAULT 3,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "loans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "credit_cards" (
    "id" TEXT NOT NULL,
    "card_name" TEXT NOT NULL,
    "issuer" TEXT NOT NULL,
    "card_last_four" VARCHAR(4) NOT NULL,
    "credit_limit" DECIMAL(12,2) NOT NULL,
    "current_outstanding" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "minimum_due" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "statement_date" INTEGER NOT NULL,
    "due_date" INTEGER NOT NULL,
    "next_due_date" DATE NOT NULL,
    "billing_cycle_start" DATE,
    "billing_cycle_end" DATE,
    "interest_rate_apr" DECIMAL(5,2) NOT NULL,
    "currency" "Currency" NOT NULL DEFAULT 'INR',
    "reward_points_balance" INTEGER NOT NULL DEFAULT 0,
    "annual_fee" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "annual_fee_due_date" DATE,
    "notes" TEXT,
    "remind_before_days" INTEGER NOT NULL DEFAULT 5,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "credit_cards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_history" (
    "id" TEXT NOT NULL,
    "reference_type" "ReferenceType" NOT NULL,
    "reference_id" TEXT NOT NULL,
    "amount_paid" DECIMAL(12,2) NOT NULL,
    "currency" "Currency" NOT NULL DEFAULT 'INR',
    "paid_date" DATE NOT NULL,
    "payment_method" "PaymentMethodType",
    "status" "PaymentStatus" NOT NULL DEFAULT 'PAID',
    "late_fee" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reminders" (
    "id" TEXT NOT NULL,
    "reference_type" "ReferenceType" NOT NULL,
    "reference_id" TEXT NOT NULL,
    "reminder_date" DATE NOT NULL,
    "reminder_type" "ReminderType" NOT NULL DEFAULT 'IN_APP',
    "status" "ReminderStatus" NOT NULL DEFAULT 'PENDING',
    "message" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reminders_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "subscriptions_next_due_date_idx" ON "subscriptions"("next_due_date");

-- CreateIndex
CREATE INDEX "subscriptions_status_idx" ON "subscriptions"("status");

-- CreateIndex
CREATE INDEX "loans_next_due_date_idx" ON "loans"("next_due_date");

-- CreateIndex
CREATE INDEX "credit_cards_next_due_date_idx" ON "credit_cards"("next_due_date");

-- CreateIndex
CREATE INDEX "payment_history_reference_type_reference_id_idx" ON "payment_history"("reference_type", "reference_id");

-- CreateIndex
CREATE INDEX "payment_history_paid_date_idx" ON "payment_history"("paid_date");

-- CreateIndex
CREATE INDEX "reminders_reference_type_reference_id_idx" ON "reminders"("reference_type", "reference_id");

-- CreateIndex
CREATE INDEX "reminders_reminder_date_status_idx" ON "reminders"("reminder_date", "status");
