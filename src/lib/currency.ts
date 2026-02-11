// Multi-currency support with exchange rate caching

type RatesCache = {
    rates: Record<string, number>;
    timestamp: number;
};

let cachedRates: RatesCache | null = null;
const CACHE_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

// Fallback rates in case API is unreachable (approximate as of Feb 2026)
const FALLBACK_RATES: Record<string, number> = {
    INR: 1,
    USD: 0.0118,
    EUR: 0.0109,
    GBP: 0.0094,
    AED: 0.0434,
};

/**
 * Fetch live exchange rates from open.er-api.com (free, no key required).
 * Rates are cached in memory for 24 hours.
 */
export async function getExchangeRates(): Promise<Record<string, number>> {
    if (cachedRates && Date.now() - cachedRates.timestamp < CACHE_DURATION_MS) {
        return cachedRates.rates;
    }

    try {
        const res = await fetch("https://open.er-api.com/v6/latest/INR", {
            next: { revalidate: 86400 }, // Next.js ISR: revalidate every 24h
        });

        if (!res.ok) throw new Error(`API responded with ${res.status}`);

        const data = await res.json();
        const rates = data.rates as Record<string, number>;

        cachedRates = {
            rates,
            timestamp: Date.now(),
        };

        return rates;
    } catch (error) {
        console.warn("Failed to fetch exchange rates, using fallback", error);
        return FALLBACK_RATES;
    }
}

/**
 * Convert an amount from one currency to INR (base currency).
 */
export async function convertToINR(
    amount: number,
    fromCurrency: string
): Promise<number> {
    if (fromCurrency === "INR") return amount;

    const rates = await getExchangeRates();
    const rate = rates[fromCurrency];

    if (!rate) {
        console.warn(`No rate found for ${fromCurrency}, returning original`);
        return amount;
    }

    // rates are based on 1 INR = X foreign, so to convert back: amount / rate
    return amount / rate;
}

/**
 * Convert an amount between any two supported currencies.
 */
export async function convertAmount(
    amount: number,
    fromCurrency: string,
    toCurrency: string
): Promise<number> {
    if (fromCurrency === toCurrency) return amount;

    const rates = await getExchangeRates();
    const fromRate = rates[fromCurrency]; // 1 INR = X from
    const toRate = rates[toCurrency]; // 1 INR = X to

    if (!fromRate || !toRate) {
        console.warn(`Missing rate for ${fromCurrency} or ${toCurrency}`);
        return amount;
    }

    // Convert from → INR → to
    const inINR = amount / fromRate;
    return inINR * toRate;
}
