import { keepPreviousData, useQuery } from "@tanstack/react-query"
import {
    fetchGames,
    fetchDeals,
    fetchHistoricalLows,
    searchSteamGames,
    fetchGame,
    fetchSteamDetails,
    fetchPriceHistory,
    fetchGameAnalytics
} from "../api/games";

import { useAuth } from "./useAuth";
import { getData } from "../api/getData";

export function useGames(params = {}){
    return useQuery({
        queryKey: ["games", "list", params],
        queryFn: async () => getData(await fetchGames(params), "Failed to load games."),
        placeholderData: keepPreviousData
    })
}

export function useDeals(params = {}){
    return useQuery({
        queryKey: ["games", "deals", params],
        queryFn: async () => getData(await fetchDeals(params), "Failed to load deals."),
        placeholderData: keepPreviousData
    })
}

export function useHistoricalLows(params = {}){
    return useQuery({
        queryKey: ["games", "historical-lows", params],
        queryFn: async () => getData(await fetchHistoricalLows(params), "Failed to load historical lows."),
        placeholderData: keepPreviousData
    })
}

export function useSteamSearch(query = ""){
    const trimmedQuery = query.trim()

    return useQuery({
        queryKey: ["games", "search", trimmedQuery],
        queryFn: async () => getData(await searchSteamGames(trimmedQuery), "Failed to search games."),
        enabled: !!trimmedQuery
    })
}

export function useGame(steamId){
    const { user } = useAuth()

    return useQuery({
        queryKey: ["games", "detail", steamId, user?.id],
        queryFn: async () => getData(await fetchGame(steamId), "Failed to load game."),
        enabled: !!steamId
    })
}

export function useSteamDetails(steamId){
    return useQuery({
        queryKey: ["games", "steam-details", steamId],
        queryFn: async () => getData(await fetchSteamDetails(steamId), "Failed to load game details."),
        enabled: !!steamId,
        staleTime: 60 * 60 * 1000,
        retry: false
    })
}

export function usePriceHistory(steamId, params = {}){
    return useQuery({
        queryKey: ["games", "history", steamId, params],
        queryFn: async () => getData(await fetchPriceHistory(steamId, params), "Failed to load price history."),
        enabled: !!steamId
    })
}

export function useGameAnalytics(steamId){
    return useQuery({
        queryKey: ["games", "analytics", steamId],
        queryFn: async () => getData(await fetchGameAnalytics(steamId), "Failed to load analytics."),
        enabled: !!steamId
    })
}
