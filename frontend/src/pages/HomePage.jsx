import { Link } from "react-router-dom";
import GameGrid from "../components/GameGrid";
import { useAuth } from "../hooks/useAuth";
import { useDeals, useHistoricalLows } from "../hooks/useGames";

const SECTION_SIZE = 4

function GameSection({title, to, query}){
    return (
        <section className="mt-8">
            <div className="mb-4 flex items-center justify-between gap-4">
                <h2 className="text-xl font-bold">{title}</h2>
                <Link to={to} className="link link-primary shrink-0" aria-label={`See all: ${title}`}>See all</Link>
            </div>
            <GameGrid query={query} />
        </section>
    )
}

function HomePage(){
    const { user } = useAuth()
    const deals = useDeals({page_size: SECTION_SIZE})
    const historicalLows = useHistoricalLows({page_size: SECTION_SIZE, ordering: "current_price"})

    return (
        <>
            <section className="flex flex-col items-start gap-4 rounded-box bg-base-100 p-8 shadow-sm">
                <h1 className="text-3xl font-bold">Find the right time to buy Steam games</h1>
                <p className="opacity-70">Compare deals, check price history and keep a wishlist of the games you want.</p>
                <div className="flex flex-wrap gap-2">
                    <Link to="/deals" className="btn btn-primary">Browse deals</Link>
                    {user
                        ? <Link to="/wishlist" className="btn">My wishlist</Link>
                        : <Link to="/register" className="btn">Create account</Link>}
                </div>
            </section>

            <GameSection title="Biggest discounts" to="/deals" query={deals} />
            <GameSection
                title="Cheapest historical lows"
                to="/historical-lows?ordering=current_price"
                query={historicalLows}
            />
        </>
    )
}

export default HomePage
