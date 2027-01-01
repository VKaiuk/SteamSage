// Pass the query's refetch as onRetry to show a "Try again" button.
function ErrorMessage({error, onRetry}){
    return (
        <div role="alert" className="alert alert-error">
            <span>{error?.message ?? "Something went wrong."}</span>
            {onRetry && (
                <button type="button" className="btn btn-sm" onClick={() => onRetry()}>Try again</button>
            )}
        </div>
    )
}

export default ErrorMessage
