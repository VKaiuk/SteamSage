export async function getData(res, message){
    if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail ?? err.steam_id?.[0] ?? message)
    }

    return res.status === 204 ? null : res.json()
}
