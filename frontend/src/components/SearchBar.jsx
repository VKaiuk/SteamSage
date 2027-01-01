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
        <form role="search" className="w-full sm:w-64" onSubmit={handleSubmit}>
            <input
                key={search}
                type="search"
                name="search"
                className="input input-sm w-full"
                placeholder="Search games"
                aria-label="Search games"
                defaultValue={search}
            />
        </form>
    )
}

export default SearchBar
