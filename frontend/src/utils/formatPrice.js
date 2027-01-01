// The API returns prices in cents: 1299 -> "CA$12.99".
export function formatPrice(cents, currency = "CAD"){
    if (cents === null || cents === undefined) return "No price"
    if (cents === 0) return "Free"

    return new Intl.NumberFormat("en-US", {style: "currency", currency}).format(cents / 100)
}
