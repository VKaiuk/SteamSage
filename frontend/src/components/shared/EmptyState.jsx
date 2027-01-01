// Children are optional, for example a link to another page.
function EmptyState({title, message, children}){
    return (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
            <h2 className="text-xl font-semibold">{title}</h2>
            {message && <p className="opacity-70">{message}</p>}
            {children}
        </div>
    )
}

export default EmptyState
