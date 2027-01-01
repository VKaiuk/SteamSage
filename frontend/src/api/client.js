import { getAccessToken } from "./tokenStorage"

export const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api/v1'

let _onTokenRefresh = null
let _onLogout = null

export function setAuthCallback({onTokenRefresh, onLogout}){
    _onTokenRefresh = onTokenRefresh
    _onLogout = onLogout
}

let promiseRefresh = null

async function apiClient(endpoint, options = {}){
    const accessToken = getAccessToken()

    const headers = {
        "Content-Type": "application/json",
        ...options.headers,
        ...(accessToken ? {Authorization: `Bearer ${accessToken}`} : {})
    }

    let res = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers
    })

    if (res.status === 401 && getAccessToken() && _onTokenRefresh){
        let newAccessToken
        try {
            if (!promiseRefresh){
                promiseRefresh = _onTokenRefresh().finally(() => {
                    promiseRefresh = null
                })
            }

            newAccessToken = await promiseRefresh
        } catch {
            _onLogout?.()
            return res
        }

        res = await fetch(`${BASE_URL}${endpoint}`, {
            ...options,
            headers: {...headers, Authorization: `Bearer ${newAccessToken}`}
        })
    }

    return res
}

export default apiClient


