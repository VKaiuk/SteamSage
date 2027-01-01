import { useState } from "react";

const STEAM_IMAGES_URL = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps"

function GameImage({game}){
    const src = game.header_image || `${STEAM_IMAGES_URL}/${game.steam_id}/header.jpg`
    const [failedSrc, setFailedSrc] = useState(null)

    if (failedSrc === src) {
        return (
            <div aria-hidden="true" className="flex aspect-[460/215] w-full items-center justify-center bg-base-300 p-4 text-center text-sm opacity-70">
                <span className="line-clamp-2">{game.title}</span>
            </div>
        )
    }

    return (
        <img
            src={src}
            alt=""
            loading="lazy"
            className="aspect-[460/215] w-full bg-base-300 object-cover"
            onError={() => setFailedSrc(src)}
        />
    )
}

export default GameImage
