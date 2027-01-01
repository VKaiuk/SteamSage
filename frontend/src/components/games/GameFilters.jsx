const DEFAULT_ORDERING = "-review_count"

const SORT_OPTIONS = [
    {value: "-review_count", label: "Most popular"},
    {value: "title", label: "Title"},
    {value: "-discount_percent", label: "Biggest discount"},
    {value: "current_price", label: "Lowest price"},
    {value: "-current_price", label: "Highest price"}
]

const DISCOUNTS = [25, 50, 75, 90]

const NO_FILTERS = {ordering: "", min_price: "", max_price: "", min_discount: ""}

// filters and onChange come from useGameListParams.
function GameFilters({filters, onChange}){
    const hasFilters = Object.keys(NO_FILTERS).some((key) => filters[key])

    function handleSubmit(event){
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        onChange({min_price: form.get("min_price"), max_price: form.get("max_price")})
    }

    return (
        <form className="mb-4 flex flex-wrap items-end gap-3" onSubmit={handleSubmit}>
            <label className="flex flex-col gap-1 text-sm">
                Sort by
                <select
                    className="select select-sm w-44"
                    value={filters.ordering || DEFAULT_ORDERING}
                    onChange={(event) => onChange({ordering: event.target.value})}
                >
                    {SORT_OPTIONS.map(({value, label}) => <option key={value} value={value}>{label}</option>)}
                </select>
            </label>

            <label className="flex flex-col gap-1 text-sm">
                Discount
                <select
                    className="select select-sm w-32"
                    value={filters.min_discount}
                    onChange={(event) => onChange({min_discount: event.target.value})}
                >
                    <option value="">Any</option>
                    {DISCOUNTS.map((discount) => <option key={discount} value={discount}>{discount}% or more</option>)}
                </select>
            </label>

            {/* The keys reset the inputs when the prices in the URL change. */}
            <label className="flex flex-col gap-1 text-sm">
                Min price (CA$)
                <input
                    key={`min-${filters.min_price}`}
                    type="number"
                    name="min_price"
                    min="0"
                    step="0.01"
                    className="input input-sm w-28"
                    defaultValue={filters.min_price}
                />
            </label>
            <label className="flex flex-col gap-1 text-sm">
                Max price (CA$)
                <input
                    key={`max-${filters.max_price}`}
                    type="number"
                    name="max_price"
                    min="0"
                    step="0.01"
                    className="input input-sm w-28"
                    defaultValue={filters.max_price}
                />
            </label>

            <button type="submit" className="btn btn-outline btn-sm">Apply price</button>
            {hasFilters && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange(NO_FILTERS)}>
                    Clear filters
                </button>
            )}
        </form>
    )
}

export default GameFilters
