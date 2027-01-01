import GameFilters from "../components/GameFilters";
import GameGrid from "../components/GameGrid";
import { useGameListParams } from "../hooks/useGameListParams";
import { useDeals } from "../hooks/useGames";

function DealsPage(){
    const { filters, page, params, setFilters, setPage } = useGameListParams()
    const query = useDeals(params)

    return (
        <>
            <h1 className="mb-4 text-2xl font-bold">Deals</h1>
            <GameFilters filters={filters} onChange={setFilters} defaultOrdering="-discount_percent" />
            <GameGrid query={query} page={page} onPageChange={setPage} emptyTitle="No deals found" />
        </>
    )
}

export default DealsPage
