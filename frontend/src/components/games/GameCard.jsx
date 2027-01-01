import { Link } from "react-router-dom";
import GameImage from "./GameImage";
import PriceTag from "./PriceTag";
import ReviewScore from "./ReviewScore";

function GameCard({game}){
    const isHistoricalLow = game.discount_percent > 0 && game.current_price === game.lowest_price

    return (
        <Link
            to={`/games/${game.steam_id}`}
            className="flex h-full flex-col border border-base-300 bg-base-100 transition-colors hover:border-primary"
        >
            <div className="relative">
                <GameImage game={game} />
                {isHistoricalLow && (
                    <span className="absolute bottom-0 left-0 bg-primary px-2 py-1 text-xs font-bold text-primary-content uppercase">
                        Historical low
                    </span>
                )}
            </div>
            <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                <div className="flex flex-col gap-1">
                    <h2 className="line-clamp-2 font-semibold" title={game.title}>{game.title}</h2>
                    <ReviewScore game={game} />
                </div>
                <PriceTag game={game} />
            </div>
        </Link>
    )
}

export default GameCard
