import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

function Layout(){
    return (
        <div className="flex min-h-screen flex-col bg-base-200">
            <Navbar />
            <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col p-4">
                <Outlet />
            </main>
        </div>
    )
}

export default Layout
