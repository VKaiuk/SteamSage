import { useEffect } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router-dom";
import Navbar from "./Navbar";

function Layout(){
    const { pathname, search } = useLocation()
    const navigationType = useNavigationType()

    // Start new pages at the top. "POP" is back/forward, where the browser restores the position.
    useEffect(() => {
        if (navigationType !== "POP") window.scrollTo(0, 0)
    }, [pathname, search, navigationType])

    return (
        <div className="flex min-h-screen flex-col bg-base-200">
            <Navbar />
            <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-6">
                <Outlet />
            </main>
        </div>
    )
}

export default Layout
