export async function getData(res, message){
    if (!res.ok) {
        // Some errors, such as a server crash, return HTML instead of JSON.
        const err = await res.json().catch(() => ({}))
        const error = new Error(err.detail ?? err.steam_id?.[0] ?? message)
        error.status = res.status
        throw error
    }

    return res.status === 204 ? null : res.json()
}
