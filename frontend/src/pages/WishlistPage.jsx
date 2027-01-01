import { Link, Navigate } from "react-router-dom";
import EmailSetting from "../components/shared/EmailSetting";
import EmptyState from "../components/shared/EmptyState";
import ErrorMessage from "../components/shared/ErrorMessage";
import GameCard from "../components/games/GameCard";
import Loading from "../components/shared/Loading";
import Pagination from "../components/shared/Pagination";
import WishlistButton from "../components/games/WishlistButton";
import { useGameListParams } from "../hooks/useGameListParams";
import { useWishlist } from "../hooks/useWishlist";

function WishlistPage(){
    const { page, setPage } = useGameListParams()
    const { data, error, isPending, isPlaceholderData, refetch } = useWishlist({page})

    if (error?.status === 404 && page > 1) return <Navigate to="/wishlist" replace />

    function renderContent(){
        if (isPending) return <Loading label="Loading wishlist..." />
        if (error) return <ErrorMessage error={error} onRetry={refetch} />

        if (!data.results.length) {
            return (
                <EmptyState title="Your wishlist is empty" message="Open a game and add it to your wishlist.">
                    <Link to="/deals" className="btn btn-primary">Browse deals</Link>
                </EmptyState>
            )
        }

        return (
            <>
                <ul
                    aria-busy={isPlaceholderData}
                    className={`grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 ${isPlaceholderData ? "opacity-50" : ""}`}
                >
                    {data.results.map(({id, game}) => (
                        <li key={id} className="flex flex-col gap-2">
                            <div className="flex-1"><GameCard game={game} /></div>
                            <WishlistButton steamId={game.steam_id} isWishlisted />
                        </li>
                    ))}
                </ul>
                <Pagination page={page} count={data.count} onPageChange={setPage} />
            </>
        )
    }

    return (
        <>
            <h1 className="mb-4 text-2xl font-bold">Wishlist</h1>
            <EmailSetting />
            {renderContent()}
        </>
    )
}

export default WishlistPage
