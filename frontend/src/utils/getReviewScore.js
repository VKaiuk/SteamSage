export function getReviewScore(count, percent){
    if (count < 10) return null

    if (percent >= 80) {
        if (percent >= 95 && count >= 500) return {label: "Overwhelmingly Positive", color: "text-primary"}
        return {label: count >= 50 ? "Very Positive" : "Positive", color: "text-primary"}
    }

    if (percent >= 70) return {label: "Mostly Positive", color: "text-primary"}
    if (percent >= 40) return {label: "Mixed", color: "text-warning"}
    if (percent >= 20) return {label: "Mostly Negative", color: "text-error"}
    if (count >= 500) return {label: "Overwhelmingly Negative", color: "text-error"}

    return {label: count >= 50 ? "Very Negative" : "Negative", color: "text-error"}
}
