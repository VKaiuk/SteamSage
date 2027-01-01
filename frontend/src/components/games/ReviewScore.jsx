import { getReviewScore } from "../../utils/getReviewScore";

function ReviewScore({game}){
    const { review_count, positive_percent } = game

    if (!review_count) return <p className="text-sm opacity-70">No reviews</p>

    const score = getReviewScore(review_count, positive_percent)
    const count = review_count.toLocaleString("en-US")

    if (!score) return <p className="text-sm opacity-70">{count} {review_count === 1 ? "review" : "reviews"}</p>

    return (
        <p className="text-sm" title={`${positive_percent}% of ${count} reviews are positive`}>
            <span className={`font-semibold ${score.color}`}>{score.label}</span>{" "}
            <span className="opacity-70">({count})</span>
        </p>
    )
}

export default ReviewScore
