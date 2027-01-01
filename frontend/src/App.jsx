import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import DealsPage from "./pages/DealsPage";
import GameDetailPage from "./pages/GameDetailPage";
import GamesPage from "./pages/GamesPage";
import HistoricalLowsPage from "./pages/HistoricalLowsPage";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import RegisterPage from "./pages/RegisterPage";

function App(){
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<Layout />}>
                    <Route path="/" element={<h1 className="text-2xl">SteamSage</h1>} />
                    <Route path="/games" element={<GamesPage />} />
                    <Route path="/games/:steamId" element={<GameDetailPage />} />
                    <Route path="/deals" element={<DealsPage />} />
                    <Route path="/historical-lows" element={<HistoricalLowsPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />

                    <Route element={<ProtectedRoute />}>
                        <Route path="/wishlist" element={<h1 className="text-2xl">Wishlist</h1>} />
                    </Route>

                    <Route path="*" element={<NotFoundPage />} />
                </Route>
            </Routes>
        </BrowserRouter>
    )
}

export default App
