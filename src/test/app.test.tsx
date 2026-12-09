import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { routes } from '../routes'
import { makeStore } from '../store/store'

const products = Array.from({ length: 20 }, (_, index) => ({
  id: index + 1,
  title: `Product ${index + 1}`,
  price: (index + 1) * 10,
  rating: 4.2,
  category: 'beauty',
  brand: index % 2 === 0 ? 'Acme' : 'Bolt',
  thumbnail: 'thumb.png',
  images: ['image.png'],
  description: 'A fine product.',
  reviews: [],
}))

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })

function fakeApi(url: string) {
  const { pathname, searchParams } = new URL(url)
  if (pathname === '/products/categories') return json([{ slug: 'beauty', name: 'Beauty' }])
  if (pathname === '/products' || pathname.startsWith('/products/category/')) {
    const limit = Number(searchParams.get('limit')) || products.length
    const skip = Number(searchParams.get('skip'))
    return json({ products: products.slice(skip, skip + limit), total: products.length })
  }
  const match = products.find((p) => pathname === `/products/${p.id}`)
  return match ? json(match) : json({ message: 'not found' }, 404)
}

function open(path: string, api: (input: string) => Response = fakeApi) {
  vi.stubGlobal('fetch', vi.fn(async (request: Request) => api(request.url)))
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <Provider store={makeStore(new URL(path, 'http://app.test'))}>
      <RouterProvider router={router} />
    </Provider>,
  )
  return { router, user: userEvent.setup() }
}

describe('app', () => {
  it('keeps filters and page after visiting a product and going back', async () => {
    const { router, user } = open('/')

    await user.click(await screen.findByRole('checkbox', { name: 'Beauty' }))
    await user.click(await screen.findByRole('checkbox', { name: 'Acme' }))
    await user.type(screen.getByRole('textbox', { name: 'Min price' }), '30{Enter}')
    const filtered = router.state.location.search
    expect(filtered).toBe('?category=beauty&brand=Acme&min=30')

    await user.click(await screen.findByRole('link', { name: /Product 3/ }))
    expect(await screen.findByRole('heading', { name: 'Product 3' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '← Back' }))
    expect(router.state.location.search).toBe(filtered)
    expect(screen.getByRole('checkbox', { name: 'Acme' })).toBeChecked()
    expect(screen.getByRole('textbox', { name: 'Min price' })).toHaveValue('30')
  })

  it('steps through the filtered products and still goes Back to the listing', async () => {
    const { router, user } = open('/?brand=Acme')

    await user.click(await screen.findByRole('link', { name: /Product 3\b/ }))
    await user.click(await screen.findByRole('button', { name: 'Next →' }))
    expect(await screen.findByRole('heading', { name: 'Product 5' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '← Previous' }))
    expect(await screen.findByRole('heading', { name: 'Product 3' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '← Back' }))
    expect(router.state.location.pathname + router.state.location.search).toBe('/?brand=Acme')
  })

  it('still has the filters after a reload on a product page', async () => {
    const first = open('/?brand=Acme')
    await first.user.click(await screen.findByRole('link', { name: /Product 3\b/ }))
    cleanup()

    const { router, user } = open('/product/3')
    await user.click(await screen.findByRole('button', { name: '← Back' }))

    expect(await screen.findByRole('checkbox', { name: 'Acme' })).toBeChecked()
    expect(router.state.location.search).toBe('?brand=Acme')
  })

  it('offers a retry when only the brand list fails', async () => {
    let failing = true
    const { user } = open('/', (url) => (failing && url.includes('limit=0') ? json({}, 500) : fakeApi(url)))

    const retry = await screen.findByRole('button', { name: 'Retry brands' })
    failing = false
    await user.click(retry)

    expect(await screen.findByRole('checkbox', { name: 'Acme' })).toBeInTheDocument()
  })

  it('returns to page 1 when a filter changes', async () => {
    const { router, user } = open('/?page=2')

    expect(await screen.findByRole('link', { name: /Product 13/ })).toBeInTheDocument()
    await user.click(screen.getByRole('checkbox', { name: 'Bolt' }))

    expect(router.state.location.search).toBe('?brand=Bolt')
    expect(screen.getByRole('link', { name: /Product 2\b/ })).toBeInTheDocument()
  })

  it('requests each page with limit and skip', async () => {
    const { user } = open('/')

    await user.click(await screen.findByRole('button', { name: 'Page 2' }))
    expect(await screen.findByRole('link', { name: /Product 9\b/ })).toBeInTheDocument()

    const urls = vi.mocked(fetch).mock.calls.map(([request]) => (request as Request).url)
    expect(urls.some((url) => url.includes('limit=8&skip=8'))).toBe(true)
  })

  it('opens and closes the filters from the menu button', async () => {
    const { user } = open('/')
    const menu = screen.getByRole('button', { name: 'Toggle filters' })

    expect(screen.getByRole('complementary', { name: 'Filters' })).toBeVisible()
    await user.click(menu)
    expect(menu).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('complementary', { name: 'Filters' })).not.toBeInTheDocument()
    await user.click(menu)
    expect(screen.getByRole('complementary', { name: 'Filters' })).toBeVisible()
  })

  it('sorts through the API, returns to page 1 and survives Clear all', async () => {
    const { router, user } = open('/?page=2')

    await user.selectOptions(screen.getByRole('combobox', { name: 'Sort by' }), 'price-desc')
    expect(router.state.location.search).toBe('?sort=price-desc')
    const urls = () => vi.mocked(fetch).mock.calls.map(([request]) => (request as Request).url)
    await vi.waitFor(() => expect(urls().some((url) => url.includes('sortBy=price&order=desc'))).toBe(true))

    await user.click(screen.getByRole('button', { name: 'Clear all' }))
    expect(router.state.location.search).toBe('?sort=price-desc')
  })

  it('removes one filter from its chip and keeps the rest', async () => {
    const { router, user } = open('/?brand=Acme&min=30')

    await user.click(await screen.findByRole('button', { name: 'Remove Acme' }))

    expect(router.state.location.search).toBe('?min=30')
    expect(screen.getByRole('checkbox', { name: 'Acme' })).not.toBeChecked()
    expect(screen.getByRole('button', { name: 'Remove Min $30.00' })).toBeInTheDocument()
  })

  it('applies the search box without needing Enter', async () => {
    const { router, user } = open('/')
    await screen.findByText('20 products')

    await user.type(screen.getByRole('searchbox', { name: 'Search products' }), 'product 17')

    expect(await screen.findByText('1 product')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?q=product+17')
  })

  it('offers a retry after a failed request', async () => {
    let failing = true
    const { user } = open('/', (input) => (failing && !input.includes('categories') ? json({}, 500) : fakeApi(input)))

    expect(await screen.findByRole('heading', { name: 'Couldn’t load products' })).toBeInTheDocument()
    failing = false
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText('20 products')).toBeInTheDocument()
  })

  it('says when a product does not exist, and Back goes to the listing', async () => {
    const { router, user } = open('/product/999')

    expect(await screen.findByRole('alert')).toHaveTextContent('Product not found')
    await user.click(screen.getByRole('button', { name: '← Back' }))

    expect(router.state.location.pathname).toBe('/')
  })

  it('redirects /product without an id to the listing', async () => {
    const { router } = open('/product')

    expect(await screen.findByText('20 products')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
  })
})
