import { useLocation, useNavigate, useParams } from 'react-router'
import { ImageGallery } from '../components/ImageGallery'
import { ProductPager } from '../components/ProductPager'
import { Rating } from '../components/Rating'
import { ReviewList } from '../components/ReviewList'
import { StateMessage } from '../components/StateMessage'
import { formatPrice, formatSlug } from '../lib/format'
import { useGetProductQuery } from '../store/productsApi'
import type { Product } from '../types'

function ProductInfo({ product }: { product: Product }) {
  return (
    <>
      <h1>{product.title}</h1>
      <div className="card-meta">
        <strong className="price-large">{formatPrice(product.price)}</strong>
        <Rating value={product.rating} />
      </div>
      <dl>
        <dt>Brand:</dt>
        <dd>{product.brand ?? 'Not specified'}</dd>
        <dt>Category:</dt>
        <dd>{formatSlug(product.category)}</dd>
      </dl>
      <section>
        <h2>Description</h2>
        <p>{product.description}</p>
      </section>
      <section>
        <h2>Reviews</h2>
        <ReviewList reviews={product.reviews} />
      </section>
    </>
  )
}

export function ProductDetailPage() {
  const { id = '' } = useParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const { currentData: product, error, isFetching, refetch } = useGetProductQuery(id)
  const loading = !product && isFetching
  const goBack = () => (state?.fromList ? navigate(-1) : navigate('/'))

  const back = (
    <button type="button" className="button back" onClick={goBack}>
      ← Back
    </button>
  )

  if (!product && !loading) {
    const notFound = error !== undefined && 'status' in error && (error.status === 404 || error.status === 400)
    return (
      <>
        {back}
        {notFound ? (
          <StateMessage title="Product not found" isError>
            It may have been removed, or the link is wrong.
          </StateMessage>
        ) : (
          <StateMessage title="Couldn’t load this product" action={{ label: 'Try again', onClick: refetch }} isError>
            Check your connection and try again.
          </StateMessage>
        )}
      </>
    )
  }

  return (
    <article className="detail">
      <title>{product ? `${product.title} · ShopList` : 'ShopList'}</title>
      <div className="detail-media">
        {back}
        {product ? (
          <ImageGallery
            key={product.id}
            images={product.images.length > 0 ? product.images : [product.thumbnail]}
            title={product.title}
          />
        ) : (
          <div className="gallery-main skeleton" />
        )}
        <ProductPager productId={Number(id)} />
      </div>
      <div className="detail-info">
        {product ? <ProductInfo product={product} /> : <div className="skeleton" role="status" aria-label="Loading product" />}
      </div>
    </article>
  )
}
