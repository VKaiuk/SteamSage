import GameFilters from "../components/games/GameFilters";
import GameGrid from "../components/games/GameGrid";
import { useGameListParams } from "../hooks/useGameListParams";
import { useGames } from "../hooks/useGames";

function GamesPage(){
    const { filters, page, params, setFilters, setPage } = useGameListParams()
    const query = useGames(params)

    return (
        <>
            <h1 className="mb-4 text-2xl font-bold">{filters.search ? `Results for "${filters.search}"` : "Games"}</h1>
            <GameFilters filters={filters} onChange={setFilters} />
            <GameGrid query={query} page={page} onPageChange={setPage} />
        </>
    )
}

export default GamesPage
