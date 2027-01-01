import { Link } from "react-router-dom";
import GameGrid from "../components/games/GameGrid";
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
    // A bigger discount, so this section differs from the popular deals above.
    const historicalLows = useHistoricalLows({page_size: SECTION_SIZE, min_discount: 75})

    return (
        <>
            <section className="flex flex-col items-start gap-4 border border-base-300 bg-base-100 p-8">
                <h1 className="text-3xl font-bold">Find the right time to buy Steam games</h1>
                <p className="opacity-70">Compare deals, check price history and keep a wishlist of the games you want.</p>
                <div className="flex flex-wrap gap-2">
                    <Link to="/deals" className="btn btn-primary">Browse deals</Link>
                    {user
                        ? <Link to="/wishlist" className="btn btn-outline">My wishlist</Link>
                        : <Link to="/register" className="btn btn-outline">Create account</Link>}
                </div>
            </section>

            <GameSection title="Popular deals" to="/deals" query={deals} />
            <GameSection
                title="Historical lows: 75% off or more"
                to="/historical-lows?min_discount=75"
                query={historicalLows}
            />
        </>
    )
}

export default HomePage
