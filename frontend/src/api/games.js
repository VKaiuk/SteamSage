import apiClient from "./client";
import { buildQuery } from "./buildQuery";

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

export async function fetchSteamDetails(steamId){
    return apiClient(`/games/${steamId}/steam-details/`)
}

export async function fetchPriceHistory(steamId, params){
    return apiClient(`/games/${steamId}/history/${buildQuery(params)}`)
}

export async function fetchGameAnalytics(steamId){
    return apiClient(`/games/${steamId}/analytics/`)
}
