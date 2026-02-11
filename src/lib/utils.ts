import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const INR_FORMATTER = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

const CURRENCY_FORMATTERS: Record<string, Intl.NumberFormat> = {
  INR: INR_FORMATTER,
  USD: new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }),
  EUR: new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }),
  GBP: new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }),
  AED: new Intl.NumberFormat("en-AE", { style: "currency", currency: "AED" }),
}

export function formatCurrency(amount: number | string, currency: string = "INR"): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount
  const formatter = CURRENCY_FORMATTERS[currency] ?? INR_FORMATTER
  return formatter.format(num)
}

export function toNumber(value: unknown): number {
  if (typeof value === "number") return value
  if (typeof value === "string") return parseFloat(value)
  return Number(value)
}
