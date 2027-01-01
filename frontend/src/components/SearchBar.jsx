import { useNavigate, useSearchParams } from "react-router-dom";

function SearchBar(){
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const search = searchParams.get("search") ?? ""

    function handleSubmit(event){
        event.preventDefault()
        const query = new FormData(event.currentTarget).get("search").trim()
        navigate(query ? `/games?${new URLSearchParams({search: query})}` : "/games")
    }

    return (
        <form role="search" onSubmit={handleSubmit}>
            <label className="input w-full bg-base-200">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m16.5 16.5 4.5 4.5" />
                </svg>
                <input
                    key={search}
                    type="search"
                    name="search"
                    placeholder="Search for games"
                    aria-label="Search games"
                    defaultValue={search}
                />
            </label>
        </form>
    )
}

export default SearchBar
