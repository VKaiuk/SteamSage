import { Link } from "react-router-dom";
import EmptyState from "../components/shared/EmptyState";

function NotFoundPage(){
    return (
        <EmptyState title="Page not found" message="This page doesn't exist.">
            <Link to="/" className="btn btn-primary">Go home</Link>
        </EmptyState>
    )
}

export default NotFoundPage
