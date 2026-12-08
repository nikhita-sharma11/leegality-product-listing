import { formatDate } from '../lib/format'
import type { Review } from '../types'
import { Rating } from './Rating'

export function ReviewList({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) return <p className="hint">No reviews yet.</p>

  return (
    <ul className="reviews">
      {reviews.map((review, index) => (
        <li key={index}>
          <strong>{review.reviewerName}</strong> <Rating value={review.rating} />
          <p>{review.comment}</p>
          <time className="hint" dateTime={review.date}>
            {formatDate(review.date)}
          </time>
        </li>
      ))}
    </ul>
  )
}
