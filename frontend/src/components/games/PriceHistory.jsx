import { lazy, Suspense } from "react";
import ErrorMessage from "../shared/ErrorMessage";
import Loading from "../shared/Loading";
import { usePriceHistory } from "../../hooks/useGames";
import { formatPrice } from "../../utils/formatPrice";

// The chart library is large, so load it only when there is a chart to show.
const PriceHistoryChart = lazy(() => import("./PriceHistoryChart"))

// The most records the API returns in one page.
const MAX_RECORDS = 40

function PriceHistory({game}){
    const { data, error, isPending, refetch } = usePriceHistory(game.steam_id, {page_size: MAX_RECORDS})

    function renderContent(){
        if (isPending) return <Loading label="Loading price history..." />
        if (error) return <ErrorMessage error={error} onRetry={refetch} />
        if (!data.count) return <p className="opacity-70">No prices recorded yet.</p>

        return (
            <>
                {data.count === 1 ? (
                    <p className="opacity-70">
                        Only one price recorded so far. The chart will appear after the price changes.
                    </p>
                ) : (
                    <Suspense fallback={<Loading label="Loading chart..." />}>
                        <PriceHistoryChart history={data.results} game={game} />
                    </Suspense>
                )}
                {data.count > MAX_RECORDS && (
                    <p className="text-sm opacity-70">Showing the last {MAX_RECORDS} of {data.count} price changes.</p>
                )}

                <details>
                    <summary className="cursor-pointer text-sm">Show as table</summary>
                    <div className="mt-2 max-h-80 overflow-auto">
                        <table className="table table-sm">
                            <thead>
                                <tr><th>Date</th><th>Price</th><th>Regular price</th><th>Discount</th></tr>
                            </thead>
                            <tbody>
                                {data.results.map((record) => (
                                    <tr key={record.recorded_at}>
                                        <td>{new Date(record.recorded_at).toLocaleDateString()}</td>
                                        <td>{formatPrice(record.price, game.currency)}</td>
                                        <td>{formatPrice(record.original_price, game.currency)}</td>
                                        <td>{record.discount_percent}%</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </details>
            </>
        )
    }

    return (
        <section className="card border border-base-300 bg-base-100">
            <div className="card-body">
                <h2 className="card-title">Price history</h2>
                {renderContent()}
            </div>
        </section>
    )
}

export default PriceHistory
