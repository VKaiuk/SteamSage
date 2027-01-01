import { formatPrice } from "../utils/formatPrice";

function PriceTag({game}){
    const { current_price, original_price, discount_percent, currency, is_free } = game

    if (is_free || current_price === null) {
        return <span className="text-sm opacity-70">{is_free ? "Free" : "No price"}</span>
    }

    return (
        <div className="flex flex-wrap items-center gap-2">
            {discount_percent > 0 && (
                <>
                    <span className="badge badge-success badge-sm">-{discount_percent}%</span>
                    <s className="text-sm opacity-70">{formatPrice(original_price, currency)}</s>
                </>
            )}
            <span className="font-semibold">{formatPrice(current_price, currency)}</span>
        </div>
    )
}

export default PriceTag
