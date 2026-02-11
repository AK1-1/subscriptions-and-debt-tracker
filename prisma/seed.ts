import "dotenv/config"
import pg from "pg"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "../src/generated/prisma/client"

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  // Clean existing data
  await prisma.reminder.deleteMany()
  await prisma.paymentHistory.deleteMany()
  await prisma.subscription.deleteMany()
  await prisma.loan.deleteMany()
  await prisma.creditCard.deleteMany()

  console.log("Cleared existing data.")

  // --- Subscriptions ---
  const netflix = await prisma.subscription.create({
    data: {
      name: "Netflix Premium",
      category: "STREAMING",
      amount: 649,
      currency: "INR",
      billingCycle: "MONTHLY",
      nextDueDate: new Date("2026-03-01"),
      autoRenew: true,
      paymentMethod: "CREDIT_CARD",
      status: "ACTIVE",
      remindBeforeDays: 3,
    },
  })

  const spotify = await prisma.subscription.create({
    data: {
      name: "Spotify Family",
      category: "SOFTWARE",
      amount: 179,
      currency: "INR",
      billingCycle: "MONTHLY",
      nextDueDate: new Date("2026-02-25"),
      autoRenew: true,
      paymentMethod: "UPI",
      status: "ACTIVE",
      remindBeforeDays: 2,
    },
  })

  const chatgpt = await prisma.subscription.create({
    data: {
      name: "ChatGPT Plus",
      category: "SOFTWARE",
      amount: 20,
      currency: "USD",
      billingCycle: "MONTHLY",
      nextDueDate: new Date("2026-02-20"),
      autoRenew: true,
      paymentMethod: "CREDIT_CARD",
      status: "ACTIVE",
      remindBeforeDays: 3,
    },
  })

  const youtube = await prisma.subscription.create({
    data: {
      name: "YouTube Premium",
      category: "STREAMING",
      amount: 149,
      currency: "INR",
      billingCycle: "MONTHLY",
      nextDueDate: new Date("2026-03-05"),
      autoRenew: true,
      paymentMethod: "DEBIT_CARD",
      status: "TRIAL",
      trialEndDate: new Date("2026-03-15"),
      remindBeforeDays: 5,
    },
  })

  await prisma.subscription.create({
    data: {
      name: "Google Workspace",
      category: "CLOUD",
      amount: 136,
      currency: "INR",
      billingCycle: "MONTHLY",
      nextDueDate: new Date("2026-03-10"),
      autoRenew: true,
      paymentMethod: "CREDIT_CARD",
      status: "ACTIVE",
      remindBeforeDays: 3,
    },
  })

  console.log("Created 5 subscriptions.")

  // --- Loans ---
  const homeLoan = await prisma.loan.create({
    data: {
      name: "Home Loan - SBI",
      type: "HOME_LOAN",
      lender: "SBI",
      principalAmount: 3500000,
      outstandingBalance: 2850000,
      interestRate: 8.5,
      interestType: "FLOATING",
      emiAmount: 35000,
      tenureMonths: 240,
      monthsRemaining: 195,
      emiDueDate: 5,
      nextDueDate: new Date("2026-03-05"),
      currency: "INR",
      paymentMethod: "AUTO_DEBIT",
      autoDebit: true,
      prepaymentAllowed: true,
      remindBeforeDays: 3,
    },
  })

  const personalLoan = await prisma.loan.create({
    data: {
      name: "Personal Loan - HDFC",
      type: "PERSONAL_LOAN",
      lender: "HDFC Ltd",
      principalAmount: 500000,
      outstandingBalance: 320000,
      interestRate: 12.5,
      interestType: "REDUCING_BALANCE",
      emiAmount: 15000,
      tenureMonths: 48,
      monthsRemaining: 24,
      emiDueDate: 10,
      nextDueDate: new Date("2026-02-10"),
      currency: "INR",
      paymentMethod: "BANK_TRANSFER",
      autoDebit: false,
      prepaymentAllowed: true,
      remindBeforeDays: 3,
    },
  })

  console.log("Created 2 loans.")

  // --- Credit Cards ---
  const hdfc = await prisma.creditCard.create({
    data: {
      cardName: "HDFC Regalia",
      issuer: "HDFC Bank",
      cardLastFour: "4521",
      creditLimit: 300000,
      currentOutstanding: 45200,
      minimumDue: 4520,
      statementDate: 20,
      dueDate: 10,
      nextDueDate: new Date("2026-03-10"),
      billingCycleStart: new Date("2026-01-21"),
      billingCycleEnd: new Date("2026-02-20"),
      interestRateApr: 42,
      currency: "INR",
      rewardPointsBalance: 12500,
      annualFee: 2500,
      annualFeeDueDate: new Date("2026-06-15"),
      remindBeforeDays: 5,
    },
  })

  const amex = await prisma.creditCard.create({
    data: {
      cardName: "Amex Platinum",
      issuer: "American Express",
      cardLastFour: "8876",
      creditLimit: 500000,
      currentOutstanding: 0,
      minimumDue: 0,
      statementDate: 1,
      dueDate: 21,
      nextDueDate: new Date("2026-02-21"),
      billingCycleStart: new Date("2026-01-02"),
      billingCycleEnd: new Date("2026-02-01"),
      interestRateApr: 39.6,
      currency: "INR",
      rewardPointsBalance: 45000,
      annualFee: 5000,
      annualFeeDueDate: new Date("2026-09-01"),
      remindBeforeDays: 5,
    },
  })

  console.log("Created 2 credit cards.")

  // --- Payment History ---
  await prisma.paymentHistory.createMany({
    data: [
      {
        referenceType: "SUBSCRIPTION",
        referenceId: netflix.id,
        amountPaid: 649,
        currency: "INR",
        paidDate: new Date("2026-02-01"),
        paymentMethod: "CREDIT_CARD",
        status: "PAID",
      },
      {
        referenceType: "SUBSCRIPTION",
        referenceId: spotify.id,
        amountPaid: 179,
        currency: "INR",
        paidDate: new Date("2026-01-25"),
        paymentMethod: "UPI",
        status: "PAID",
      },
      {
        referenceType: "LOAN",
        referenceId: homeLoan.id,
        amountPaid: 35000,
        currency: "INR",
        paidDate: new Date("2026-02-05"),
        paymentMethod: "AUTO_DEBIT",
        status: "PAID",
      },
      {
        referenceType: "LOAN",
        referenceId: personalLoan.id,
        amountPaid: 15000,
        currency: "INR",
        paidDate: new Date("2026-02-10"),
        paymentMethod: "BANK_TRANSFER",
        status: "UPCOMING",
      },
      {
        referenceType: "CREDIT_CARD",
        referenceId: hdfc.id,
        amountPaid: 45200,
        currency: "INR",
        paidDate: new Date("2026-02-10"),
        paymentMethod: "BANK_TRANSFER",
        status: "UPCOMING",
      },
    ],
  })

  console.log("Created 5 payment history records.")

  // --- Reminders ---
  await prisma.reminder.createMany({
    data: [
      {
        referenceType: "SUBSCRIPTION",
        referenceId: chatgpt.id,
        reminderDate: new Date("2026-02-17"),
        reminderType: "IN_APP",
        status: "PENDING",
        message: "ChatGPT Plus renewal in 3 days",
      },
      {
        referenceType: "LOAN",
        referenceId: personalLoan.id,
        reminderDate: new Date("2026-02-08"),
        reminderType: "IN_APP",
        status: "SENT",
        message: "Personal Loan EMI due in 2 days",
      },
      {
        referenceType: "CREDIT_CARD",
        referenceId: hdfc.id,
        reminderDate: new Date("2026-02-07"),
        reminderType: "IN_APP",
        status: "SENT",
        message: "HDFC Regalia payment due in 3 days",
      },
      {
        referenceType: "CREDIT_CARD",
        referenceId: amex.id,
        reminderDate: new Date("2026-02-16"),
        reminderType: "IN_APP",
        status: "PENDING",
        message: "Amex Platinum payment due in 5 days",
      },
      {
        referenceType: "SUBSCRIPTION",
        referenceId: youtube.id,
        reminderDate: new Date("2026-03-10"),
        reminderType: "IN_APP",
        status: "PENDING",
        message: "YouTube Premium trial ends in 5 days",
      },
    ],
  })

  console.log("Created 5 reminders.")
  console.log("\nSeed completed successfully!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
    await pool.end()
  })
