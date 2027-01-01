import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useAddToWishlist, useRemoveFromWishlist } from "../../hooks/useWishlist";

function WishlistButton({steamId, isWishlisted}){
    const { user } = useAuth()
    const location = useLocation()
    const add = useAddToWishlist()
    const remove = useRemoveFromWishlist()

    if (!user) {
        return (
            <Link to="/login" state={{from: location.pathname + location.search}} className="btn btn-primary">
                Log in to add to wishlist
            </Link>
        )
    }

    const toggle = isWishlisted ? remove : add

    return (
        <div className="flex flex-col items-start gap-1">
            <button
                type="button"
                className={`btn ${isWishlisted ? "btn-outline" : "btn-primary"}`}
                disabled={add.isPending || remove.isPending}
                onClick={() => toggle.mutate(steamId)}
            >
                {isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            </button>
            {toggle.error && <p role="alert" className="text-sm text-error">{toggle.error.message}</p>}
        </div>
    )
}

export default WishlistButton
