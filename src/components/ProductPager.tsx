import { useLocation, useNavigate } from 'react-router'
import { filterProducts } from '../lib/filters'
import { useAppSelector } from '../store/hooks'
import { useGetProductListQuery } from '../store/productsApi'
import { Pagination } from './Pagination'

export function ProductPager({ productId }: { productId: number }) {
  const filters = useAppSelector((state) => state.filters)
  const navigate = useNavigate()
  const { state } = useLocation()

  const selected = useGetProductListQuery([...filters.categories].sort())
  const matches = filterProducts(selected.currentData ?? [], filters)
  const inMatches = matches.some((product) => product.id === productId)
  const all = useGetProductListQuery([], { skip: !selected.currentData || inMatches })

  const products = inMatches ? matches : (all.currentData ?? [])
  const index = products.findIndex((product) => product.id === productId)
  if (index === -1) return null

  const show = (position: number) =>
    navigate(`/product/${products[position - 1].id}`, { replace: true, state, preventScrollReset: true })

  return (
    <Pagination
      label="Browse products"
      itemName="Product"
      currentPage={index + 1}
      totalPages={products.length}
      onChange={show}
    />
  )
}
