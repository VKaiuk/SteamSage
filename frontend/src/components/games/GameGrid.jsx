import EmptyState from "../shared/EmptyState";
import ErrorMessage from "../shared/ErrorMessage";
import GameCard from "./GameCard";
import Loading from "../shared/Loading";
import Pagination from "../shared/Pagination";

function GameGrid({query, page, onPageChange, emptyTitle = "No games found"}){
    const { data, error, isPending, isPlaceholderData, refetch } = query

    if (isPending) return <Loading label="Loading games..." />
    if (error) return <ErrorMessage error={error} onRetry={refetch} />
    if (!data.results.length) return <EmptyState title={emptyTitle} message={onPageChange && "Try changing the filters."} />

    return (
        <>
            <ul
                aria-busy={isPlaceholderData}
                className={`grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 ${isPlaceholderData ? "opacity-50" : ""}`}
            >
                {data.results.map((game) => (
                    <li key={game.id}><GameCard game={game} /></li>
                ))}
            </ul>
            {onPageChange && <Pagination page={page} count={data.count} onPageChange={onPageChange} />}
        </>
    )
}

export default GameGrid
