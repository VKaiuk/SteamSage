function Loading({label = "Loading..."}){
    return (
        <div role="status" className="flex flex-col items-center gap-3 py-12">
            <span className="loading loading-spinner loading-lg text-primary" aria-hidden="true" />
            <span className="text-sm opacity-70">{label}</span>
        </div>
    )
}

export default Loading
