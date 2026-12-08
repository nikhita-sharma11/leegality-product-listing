import type { RouteObject } from 'react-router'
import { Layout } from './components/Layout'
import { NotFoundPage } from './pages/NotFoundPage'
import { ProductDetailPage } from './pages/ProductDetailPage'
import { ProductListingPage } from './pages/ProductListingPage'

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    errorElement: <NotFoundPage title="Something went wrong" />,
    children: [
      { path: '/', element: <ProductListingPage /> },
      { path: '/product/:id', element: <ProductDetailPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
