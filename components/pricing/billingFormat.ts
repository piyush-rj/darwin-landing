const numberFormat = new Intl.NumberFormat();

const usdFormat = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
});

export function formatCredits(value: number) {
    return numberFormat.format(value);
}

export function formatUsd(value: number) {
    return usdFormat.format(value);
}

export function formatStorage(bytes: number) {
    const gb = bytes / (1024 * 1024 * 1024);
    return `${Number.isInteger(gb) ? gb : gb.toFixed(1)} GB`;
}

export function usdPerHundredCredits(priceUsd: number, credits: number) {
    const usd = (priceUsd / credits) * 100;
    return Number.isInteger(usd) ? usdFormat.format(usd) : `$${usd.toFixed(2)}`;
}
