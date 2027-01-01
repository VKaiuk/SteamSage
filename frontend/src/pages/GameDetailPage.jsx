import { Link, useParams } from "react-router-dom";
import AnalyticsStats from "../components/games/AnalyticsStats";
import EmptyState from "../components/shared/EmptyState";
import ErrorMessage from "../components/shared/ErrorMessage";
import GameImage from "../components/games/GameImage";
import Loading from "../components/shared/Loading";
import PriceHistory from "../components/games/PriceHistory";
import PriceTag from "../components/games/PriceTag";
import ReviewScore from "../components/games/ReviewScore";
import WishlistButton from "../components/games/WishlistButton";
import { useGame } from "../hooks/useGames";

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
        <div className="flex flex-col gap-4">
            <article className="card overflow-hidden border border-base-300 bg-base-100 md:flex-row">
                <div className="md:w-1/2"><GameImage game={game} /></div>

                <div className="flex flex-1 flex-col items-start gap-4 p-6">
                    <div className="flex flex-col gap-1">
                        <h1 className="text-2xl font-bold">{game.title}</h1>
                        <ReviewScore game={game} />
                    </div>
                    {game.description && <p>{game.description}</p>}

                    <PriceTag game={game} />

                    <div className="flex flex-wrap items-start gap-2">
                        <WishlistButton key={game.steam_id} steamId={game.steam_id} isWishlisted={game.is_wishlisted} />
                        <a
                            href={`https://store.steampowered.com/app/${game.steam_id}/`}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-outline"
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

            <AnalyticsStats game={game} />
            <PriceHistory game={game} />
        </div>
    )
}

export default GameDetailPage
