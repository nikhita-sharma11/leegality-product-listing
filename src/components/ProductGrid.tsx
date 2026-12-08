import { PAGE_SIZE } from '../lib/filters'
import type { ProductSummary } from '../types'
import { ProductCard } from './ProductCard'

export function ProductGrid({ products }: { products: ProductSummary[] }) {
  return (
    <ul className="grid">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  )
}

export function ProductGridSkeleton() {
  return (
    <div className="grid" role="status" aria-label="Loading products">
      {Array.from({ length: PAGE_SIZE }, (_, index) => (
        <div key={index} className="card skeleton" />
      ))}
    </div>
  )
}
