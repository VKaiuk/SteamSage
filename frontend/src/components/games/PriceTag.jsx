import { formatPrice } from "../../utils/formatPrice";

function PriceTag({game}){
    const { current_price, original_price, discount_percent, currency, is_free } = game

    if (is_free) return <span className="text-2xl font-bold">Free</span>
    if (current_price === null) return <span className="text-sm opacity-70">No price</span>

    return (
        <div>
            {discount_percent > 0 && (
                <p className="text-sm font-semibold">
                    <s className="opacity-70">{formatPrice(original_price, currency)}</s>
                    <span className="ml-2 text-primary">-{discount_percent}%</span>
                </p>
            )}
            <p className="text-2xl font-bold">{formatPrice(current_price, currency)}</p>
        </div>
    )
}

export default PriceTag
