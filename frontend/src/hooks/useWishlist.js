import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { fetchWishlist, addToWishlist, removeFromWishlist } from "../api/wishlist";
import { getData } from "../api/getData";
import { useAuth } from "./useAuth";

export function useWishlist(params = {}){
    const { user } = useAuth()

    return useQuery({
        // The user is part of the key so accounts never share a cached wishlist.
        queryKey: ["wishlist", user?.id, params],
        queryFn: async () => getData(await fetchWishlist(params), "Failed to load wishlist."),
        enabled: !!user,
        // Keep the old page while the next one loads, but not another user's data.
        placeholderData: (previousData, previousQuery) =>
            previousQuery?.queryKey[1] === user?.id ? keepPreviousData(previousData) : undefined
    })
}

// Game details have is_wishlisted, so they are refreshed together with the wishlist.
function useRefreshWishlist(){
    const queryClient = useQueryClient()

    return () => Promise.all([
        queryClient.invalidateQueries({queryKey: ["wishlist"]}),
        queryClient.invalidateQueries({queryKey: ["games", "detail"]})
    ])
}

export function useAddToWishlist(){
    const refreshWishlist = useRefreshWishlist()

    return useMutation({
        mutationFn: async (steamId) => getData(await addToWishlist(steamId), "Failed to add game to wishlist."),
        onSuccess: refreshWishlist
    })
}

export function useRemoveFromWishlist(){
    const refreshWishlist = useRefreshWishlist()

    return useMutation({
        mutationFn: async (steamId) => getData(await removeFromWishlist(steamId), "Failed to remove game from wishlist."),
        onSuccess: refreshWishlist
    })
}
