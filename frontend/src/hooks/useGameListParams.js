import { useSearchParams } from "react-router-dom";

const FILTER_KEYS = ["search", "ordering", "min_price", "max_price", "min_discount"]

// The URL has dollars, the API expects cents.
function toCents(dollars){
    const cents = Math.round(Number(dollars) * 100)
    return dollars !== "" && cents >= 0 ? cents : undefined
}

// Keeps the page and filters in the URL, so links and the back button work.
export function useGameListParams(){
    const [searchParams, setSearchParams] = useSearchParams()

    const filters = Object.fromEntries(FILTER_KEYS.map((key) => [key, searchParams.get(key) ?? ""]))
    const pageParam = Number(searchParams.get("page"))
    const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1

    function updateUrl(changes){
        setSearchParams((current) => {
            const next = new URLSearchParams(current)

            Object.entries(changes).forEach(([key, value]) => {
                if (value) next.set(key, value)
                else next.delete(key)
            })

            return next
        })
    }

    const params = {
        ...filters,
        page,
        min_price: toCents(filters.min_price),
        max_price: toCents(filters.max_price)
    }

    // Games without a price would come first when sorting by price.
    // A minimum price of 0 leaves them out.
    if (filters.ordering.endsWith("current_price")) {
        params.min_price ??= 0
    }

    return {
        filters,
        page,
        params,
        // A new filter changes the results, so go back to page 1.
        setFilters: (changes) => updateUrl({...changes, page: null}),
        setPage: (newPage) => updateUrl({page: newPage > 1 ? String(newPage) : null})
    }
}

export default useGameListParams
