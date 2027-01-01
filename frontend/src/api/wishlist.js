import apiClient from "./client";
import { buildQuery } from "./buildQuery";

export async function fetchWishlist(params){
    return apiClient(`/wishlist/${buildQuery(params)}`)
}

export async function addToWishlist(steamId){
    return apiClient("/wishlist/", {
        method: "POST",
        body: JSON.stringify({steam_id: steamId})
    })
}

export async function removeFromWishlist(steamId){
    return apiClient(`/wishlist/${steamId}/`, {
        method: "DELETE"
    })
}
