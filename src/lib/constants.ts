export const CURRENCY_SYMBOLS: Record<string, string> = {
  INR: "\u20B9",
  USD: "$",
  EUR: "\u20AC",
  GBP: "\u00A3",
  AED: "AED",
}

export const SUBSCRIPTION_CATEGORY_LABELS: Record<string, string> = {
  STREAMING: "Streaming",
  SOFTWARE: "Software",
  CLOUD: "Cloud",
  TELECOM: "Telecom",
  INSURANCE: "Insurance",
  FITNESS: "Fitness",
  NEWS: "News",
  FINANCE: "Finance",
  GAMING: "Gaming",
  EDUCATION: "Education",
  OTHER: "Other",
}

export const BILLING_CYCLE_LABELS: Record<string, string> = {
  WEEKLY: "Weekly",
  MONTHLY: "Monthly",
  QUARTERLY: "Quarterly",
  HALF_YEARLY: "Half Yearly",
  YEARLY: "Yearly",
  CUSTOM: "Custom",
}

export const SUBSCRIPTION_STATUS_LABELS: Record<string, string> = {
  ACTIVE: "Active",
  PAUSED: "Paused",
  CANCELLED: "Cancelled",
  TRIAL: "Trial",
}

export const LOAN_TYPE_LABELS: Record<string, string> = {
  HOME_LOAN: "Home Loan",
  CAR_LOAN: "Car Loan",
  PERSONAL_LOAN: "Personal Loan",
  EDUCATION_LOAN: "Education Loan",
  GOLD_LOAN: "Gold Loan",
  BUSINESS_LOAN: "Business Loan",
  OTHER: "Other",
}

export const INTEREST_TYPE_LABELS: Record<string, string> = {
  FIXED: "Fixed",
  FLOATING: "Floating",
  REDUCING_BALANCE: "Reducing Balance",
}

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  CREDIT_CARD: "Credit Card",
  DEBIT_CARD: "Debit Card",
  UPI: "UPI",
  BANK_TRANSFER: "Bank Transfer",
  WALLET: "Wallet",
  AUTO_DEBIT: "Auto Debit",
  CASH: "Cash",
  OTHER: "Other",
}

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  PAID: "Paid",
  MISSED: "Missed",
  PARTIAL: "Partial",
  UPCOMING: "Upcoming",
}

export const INDIAN_CREDIT_CARD_ISSUERS = [
  "HDFC Bank",
  "ICICI Bank",
  "SBI Card",
  "Axis Bank",
  "Kotak Mahindra",
  "IndusInd Bank",
  "Yes Bank",
  "RBL Bank",
  "IDFC First",
  "American Express",
  "Citibank",
  "Standard Chartered",
  "HSBC",
  "Federal Bank",
  "Bank of Baroda",
] as const

export const INDIAN_LOAN_LENDERS = [
  "SBI",
  "HDFC Ltd",
  "ICICI Bank",
  "Axis Bank",
  "Bank of Baroda",
  "PNB",
  "Bajaj Finserv",
  "Tata Capital",
  "IDFC First",
  "LIC Housing Finance",
  "Kotak Mahindra",
  "Muthoot Finance",
  "Manappuram",
  "IIFL",
] as const
