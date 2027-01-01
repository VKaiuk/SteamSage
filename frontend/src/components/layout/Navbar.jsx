import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import SearchBar from "./SearchBar";

const LINKS = [
    {to: "/games", label: "Games"},
    {to: "/deals", label: "Deals"},
    {to: "/historical-lows", label: "Historical lows"}
]

function Navbar(){
    const { user, logout } = useAuth()

    return (
        <header className="border-b border-base-300 bg-base-100">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 pt-4">
                <Link to="/" className="text-2xl font-extrabold">
                    Steam<span className="text-primary">Sage</span>
                </Link>

                {/* On small screens the search moves to its own row. */}
                <div className="order-last w-full md:order-none md:w-auto md:flex-1">
                    <SearchBar />
                </div>

                <div className="ml-auto flex items-center gap-4 text-sm font-semibold">
                    <Link to="/wishlist" aria-label="Wishlist" title="Wishlist" className="hover:text-primary">
                        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
                            <path d="M12 20.5 4 12.6a5 5 0 0 1 7.1-7.1l.9.9.9-.9a5 5 0 0 1 7.1 7.1Z" />
                        </svg>
                    </Link>

                    {user ? (
                        <>
                            <span className="max-w-24 truncate sm:max-w-40" title={user.username}>{user.username}</span>
                            <button type="button" className="cursor-pointer hover:text-primary" onClick={logout}>Log out</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="hover:text-primary">Log in</Link>
                            <Link to="/register" className="hover:text-primary">Register</Link>
                        </>
                    )}
                </div>
            </div>

            <nav aria-label="Main" className="mx-auto flex max-w-6xl gap-6 overflow-x-auto px-4 pt-1 text-sm font-semibold">
                {LINKS.map(({to, label}) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({isActive}) => `shrink-0 border-b-2 py-3 -outline-offset-2 hover:text-primary ${isActive ? "border-primary text-primary" : "border-transparent"}`}
                    >
                        {label}
                    </NavLink>
                ))}
            </nav>
        </header>
    )
}

export default Navbar
