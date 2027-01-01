import { Link, useParams } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import GameImage from "../components/GameImage";
import Loading from "../components/Loading";
import PriceTag from "../components/PriceTag";
import WishlistButton from "../components/WishlistButton";
import { useGame } from "../hooks/useGames";
import { formatPrice } from "../utils/formatPrice";

function GameDetailPage(){
    const { steamId } = useParams()
    const { data: game, error, isPending, refetch } = useGame(steamId)

    if (isPending) return <Loading label="Loading game..." />

    if (error?.status === 404) {
        return (
            <EmptyState title="Game not found" message="SteamSage doesn't track this game.">
                <Link to="/games" className="btn btn-primary">Browse games</Link>
            </EmptyState>
        )
    }

    if (error) return <ErrorMessage error={error} onRetry={refetch} />

    return (
        <article className="card overflow-hidden bg-base-100 shadow-sm md:flex-row">
            <div className="md:w-1/2"><GameImage game={game} /></div>

            <div className="flex flex-1 flex-col items-start gap-4 p-6">
                <h1 className="text-2xl font-bold">{game.title}</h1>
                {game.description && <p>{game.description}</p>}

                <PriceTag game={game} />
                {game.lowest_price !== null && (
                    <p className="text-sm opacity-70">
                        Lowest recorded price: {formatPrice(game.lowest_price, game.currency)}
                    </p>
                )}

                <div className="flex flex-wrap items-start gap-2">
                    <WishlistButton key={game.steam_id} steamId={game.steam_id} isWishlisted={game.is_wishlisted} />
                    <a
                        href={`https://store.steampowered.com/app/${game.steam_id}/`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn"
                    >
                        View on Steam
                    </a>
                </div>

                {game.last_checked_at && (
                    <p className="text-xs opacity-70">
                        Price checked {new Date(game.last_checked_at).toLocaleString()}
                    </p>
                )}
            </div>
        </article>
    )
}

export default GameDetailPage
