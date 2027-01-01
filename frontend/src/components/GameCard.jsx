import { Link } from "react-router-dom";
import GameImage from "./GameImage";
import PriceTag from "./PriceTag";

function GameCard({game}){
    const isHistoricalLow = game.discount_percent > 0 && game.current_price === game.lowest_price

    return (
        <Link
            to={`/games/${game.steam_id}`}
            className="card h-full overflow-hidden bg-base-100 shadow-sm transition-shadow hover:shadow-md"
        >
            <GameImage game={game} />
            <div className="flex flex-1 flex-col gap-2 p-4">
                <h2 className="line-clamp-2 font-medium" title={game.title}>{game.title}</h2>
                <div className="mt-auto flex flex-col items-start gap-2">
                    {isHistoricalLow && <span className="badge badge-warning badge-sm">Historical low</span>}
                    <PriceTag game={game} />
                </div>
            </div>
        </Link>
    )
}

export default GameCard
