function Pagination({page, count, pageSize = 20, onPageChange}){
    const totalPages = Math.ceil(count / pageSize)

    if (totalPages <= 1) return null

    return (
        <nav aria-label="Pagination" className="flex items-center justify-center gap-4 py-6">
            <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
            >
                Previous
            </button>
            <span className="text-sm">Page {page} of {totalPages}</span>
            <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
            >
                Next
            </button>
        </nav>
    )
}

export default Pagination
