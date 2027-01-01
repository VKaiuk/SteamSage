import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatPrice } from "../../utils/formatPrice";

const AXIS_TICK = {fill: "var(--color-base-content)", fontSize: 12, opacity: 0.7}

function formatDate(time){
    return new Date(time).toLocaleDateString("en-US", {month: "short", day: "numeric", year: "numeric"})
}

function ChartTooltip({active, payload, currency}){
    if (!active || !payload?.length) return null
    const { time, price, discount } = payload[0].payload

    return (
        <div className="rounded-box border border-base-300 bg-base-100 px-3 py-2 text-sm shadow-md">
            <p className="font-semibold">{formatPrice(price, currency)}{discount > 0 && ` (-${discount}%)`}</p>
            <p className="opacity-70">{formatDate(time)}</p>
        </div>
    )
}

function PriceHistoryChart({history, game}){
    const points = history.map((record) => ({
        time: new Date(record.recorded_at).getTime(),
        price: record.price,
        discount: record.discount_percent
    })).reverse()

    const lastChecked = new Date(game.last_checked_at ?? 0).getTime()
    if (game.current_price !== null && lastChecked > points.at(-1).time) {
        points.push({time: lastChecked, price: game.current_price, discount: game.discount_percent})
    }

    return (
        <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={points} margin={{top: 8, right: 16, bottom: 0, left: 0}}>
                    <CartesianGrid vertical={false} stroke="var(--color-base-300)" />
                    <XAxis
                        dataKey="time"
                        type="number"
                        scale="time"
                        domain={["dataMin", "dataMax"]}
                        tickFormatter={formatDate}
                        tick={AXIS_TICK}
                        tickLine={false}
                        axisLine={{stroke: "var(--color-base-300)"}}
                        minTickGap={32}
                    />
                    <YAxis
                        domain={[0, "auto"]}
                        tickFormatter={(cents) => `$${(cents / 100).toFixed(2)}`}
                        tick={AXIS_TICK}
                        tickLine={false}
                        axisLine={false}
                        width={56}
                    />
                    <Tooltip content={<ChartTooltip currency={game.currency} />} />

                    <Line
                        dataKey="price"
                        type="stepAfter"
                        stroke="var(--color-primary)"
                        strokeWidth={2}
                        dot={false}
                        activeDot={{r: 5, stroke: "var(--color-base-100)", strokeWidth: 2}}
                        isAnimationActive={false}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    )
}

export default PriceHistoryChart
