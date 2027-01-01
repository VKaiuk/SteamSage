import ErrorMessage from "../shared/ErrorMessage";
import Loading from "../shared/Loading";
import { useGameAnalytics } from "../../hooks/useGames";
import { formatPrice } from "../../utils/formatPrice";

function AnalyticsStats({game}){
    const { data, error, isPending, refetch } = useGameAnalytics(game.steam_id)

    if (isPending) return <Loading label="Loading stats..." />
    if (error) return <ErrorMessage error={error} onRetry={refetch} />

    if (!data.total_records) return null

    const stats = [
        {
            label: "Lowest recorded",
            value: formatPrice(data.lowest_recorded_price, game.currency),
            note: data.is_at_historical_low ? "The price is at this low now" : null
        },
        {label: "Highest recorded", value: formatPrice(data.highest_recorded_price, game.currency)},
        {label: "Biggest discount", value: data.highest_recorded_discount ? `${data.highest_recorded_discount}%` : "None"},
        {label: "You save now", value: data.savings ? formatPrice(data.savings, game.currency) : "Nothing"}
    ]

    return (
        <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map(({label, value, note}) => (
                <div key={label} className="border border-base-300 bg-base-100 p-4">
                    <dt className="text-sm opacity-70">{label}</dt>
                    <dd className="text-xl font-bold">{value}</dd>
                    {note && <dd className="text-xs opacity-70">{note}</dd>}
                </div>
            ))}
        </dl>
    )
}

export default AnalyticsStats
