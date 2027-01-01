import { Link, useParams } from "react-router-dom";
import AnalyticsStats from "../components/AnalyticsStats";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import GameImage from "../components/GameImage";
import Loading from "../components/Loading";
import PriceHistory from "../components/PriceHistory";
import PriceTag from "../components/PriceTag";
import WishlistButton from "../components/WishlistButton";
import { useGame, useSteamDetails } from "../hooks/useGames";

function GameDetailPage(){
    const { steamId } = useParams()
    const { data: game, error, isPending, refetch } = useGame(steamId)
    const { data: steamDetails } = useSteamDetails(game?.steam_id)

    if (isPending) return <Loading label="Loading game..." />

    if (error?.status === 404) {
        return (
            <EmptyState title="Game not found" message="SteamSage doesn't track this game.">
                <Link to="/games" className="btn btn-primary">Browse games</Link>
            </EmptyState>
        )
    }

    if (error) return <ErrorMessage error={error} onRetry={refetch} />
    
    const description = steamDetails?.description || game.description
    const headerImage = steamDetails?.header_image || game.header_image
    const isFree = steamDetails?.is_free || game.is_free

    return (
        <div className="flex flex-col gap-4">
            <article className="card overflow-hidden bg-base-100 shadow-sm md:flex-row">
                <div className="md:w-1/2"><GameImage game={{...game, header_image: headerImage}} /></div>

                <div className="flex flex-1 flex-col items-start gap-4 p-6">
                    <h1 className="text-2xl font-bold">{game.title}</h1>
                    {description && <p>{description}</p>}

                    <PriceTag game={{...game, is_free: isFree}} />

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

            <AnalyticsStats game={game} />
            <PriceHistory game={game} />
        </div>
    )
}

export default GameDetailPage
