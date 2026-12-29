import apiClient from "./client";

// Turns { page: 2, search: "" } into "?page=2", skipping empty values.
function buildQuery(params = {}){
    const query = new URLSearchParams()

    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
            query.set(key, value)
        }
    })

    const queryString = query.toString()
    return queryString ? `?${queryString}` : ""
}

// Params: page, page_size, search, ordering, min_price, max_price, min_discount, is_free
export async function fetchGames(params){
    return apiClient(`/games/${buildQuery(params)}`)
}

export async function fetchDeals(params){
    return apiClient(`/games/deals/${buildQuery(params)}`)
}

export async function fetchHistoricalLows(params){
    return apiClient(`/games/historical-lows/${buildQuery(params)}`)
}

export async function searchSteamGames(query){
    return apiClient(`/games/search/${buildQuery({query})}`)
}

export async function fetchGame(steamId){
    return apiClient(`/games/${steamId}/`)
}

export async function fetchPriceHistory(steamId, params){
    return apiClient(`/games/${steamId}/history/${buildQuery(params)}`)
}

export async function fetchGameAnalytics(steamId){
    return apiClient(`/games/${steamId}/analytics/`)
}

export async function trackGame({steamId}){
    return apiClient('/games/track/', {
        method: "POST",
        body: JSON.stringify({steam_id: steamId})
    })
}
