import { Link } from 'react-router'
import { formatPrice } from '../lib/format'
import type { ProductSummary } from '../types'
import { Rating } from './Rating'

export function ProductCard({ product }: { product: ProductSummary }) {
  return (
    <Link className="card" to={`/product/${product.id}`} state={{ fromList: true }}>
      <img src={product.thumbnail} alt="" loading="lazy" width="300" height="300" />
      <h2>{product.title}</h2>
      <div className="card-meta">
        <strong>{formatPrice(product.price)}</strong>
        <Rating value={product.rating} />
      </div>
    </Link>
  )
}
