import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import SearchBar from "./SearchBar";

const LINKS = [
    {to: "/games", label: "Games"},
    {to: "/deals", label: "Deals"},
    {to: "/historical-lows", label: "Historical lows"}
]

function Navbar(){
    const { user, logout } = useAuth()
    const links = user ? [...LINKS, {to: "/wishlist", label: "Wishlist"}] : LINKS

    return (
        <header className="bg-base-100 shadow-sm">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
                <Link to="/" className="text-xl font-bold">SteamSage</Link>

                <nav aria-label="Main" className="order-last flex w-full gap-1 overflow-x-auto lg:order-none lg:w-auto">
                    {links.map(({to, label}) => (
                        <NavLink
                            key={to}
                            to={to}
                            className={({isActive}) => `btn btn-sm ${isActive ? "btn-active" : "btn-ghost"}`}
                        >
                            {label}
                        </NavLink>
                    ))}
                </nav>

                <div className="ml-auto flex items-center gap-2">
                    {user ? (
                        <>
                            <span className="max-w-32 truncate text-sm" title={user.username}>{user.username}</span>
                            <button type="button" className="btn btn-sm" onClick={logout}>Log out</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-ghost btn-sm">Log in</Link>
                            <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
                        </>
                    )}
                </div>

                <SearchBar />
            </div>
        </header>
    )
}

export default Navbar
