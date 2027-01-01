import GameFilters from "../components/games/GameFilters";
import GameGrid from "../components/games/GameGrid";
import { useGameListParams } from "../hooks/useGameListParams";
import { useHistoricalLows } from "../hooks/useGames";

function HistoricalLowsPage(){
    const { filters, page, params, setFilters, setPage } = useGameListParams()
    const query = useHistoricalLows(params)

    return (
        <>
            <h1 className="mb-4 text-2xl font-bold">Historical lows</h1>
            <GameFilters filters={filters} onChange={setFilters} />
            <GameGrid query={query} page={page} onPageChange={setPage} emptyTitle="No historical lows found" />
        </>
    )
}

export default HistoricalLowsPage
