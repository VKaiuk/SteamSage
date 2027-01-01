import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import RegisterPage from "./pages/RegisterPage";

function App(){
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<Layout />}>
                    {/* Placeholder until HomePage exists. */}
                    <Route path="/" element={<h1 className="text-2xl">SteamSage</h1>} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />

                    <Route element={<ProtectedRoute />}>
                        {/* Placeholder until WishlistPage exists. */}
                        <Route path="/wishlist" element={<h1 className="text-2xl">Wishlist</h1>} />
                    </Route>

                    <Route path="*" element={<NotFoundPage />} />
                </Route>
            </Routes>
        </BrowserRouter>
    )
}

export default App
