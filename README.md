# ShopList: product listing and detail pages

A React app built on the [DummyJSON products API](https://dummyjson.com/docs/products).

**Demo:** https://leegality-product-listing-three.vercel.app

## Setup

Requires Node 20.19+ or 22.12+.

```bash
npm ci
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server at http://localhost:5173 |
| `npm test` | Unit and integration tests (Vitest, Testing Library) |
| `npm run lint` | Lint with oxlint |
| `npm run build` | Type-check and build into `dist/` |
| `npm run preview` | Serve the production build |

`vercel.json` and `public/_redirects` send all paths to `index.html`, so `/product/:id` works on refresh on Vercel or Netlify.

## Features

- Listing with a filter sidebar (toggled by the menu icon), product grid and pagination (8 per page)
- Category, price range and brand filters that combine, plus a title and brand search
- Sorting by price or rating, kept in the URL
- Removable chips for the active filters
- Detail page at `/product/:id` with image gallery, reviews and Previous/Next browsing
- Filters, page and scroll position are kept when going Back
- Loading skeletons, retryable errors, empty and "not found" states
- Responsive layout

## Project structure

```
src/
  store/        Redux store, filter and UI slices, RTK Query API
  components/   reusable UI, with filters/ for the sidebar
  hooks/        result paging, URL sync, debounced input
  lib/          pure filtering, pagination and formatting logic
  pages/        route components
  test/         tests
```

## Architectural decisions

**Redux Toolkit holds the state.** Filters and the sidebar are slices. Server data uses RTK Query, which handles caching, loading and error state and shares duplicate requests.

**The URL mirrors the filters** (`?category=laptops&brand=Apple&min=100&page=2`). The store reads it once on load and writes to it afterwards, so refresh and link sharing work while the store stays the single source of truth. The filters are also saved per tab, so reloading a product page and going Back keeps them.

**Two ways of paginating.** With no filter, or one category, the page is requested with `limit` and `skip`, sorted with `sortBy` and `order`. The API cannot filter by price or brand, so with those, a search or several categories, the app filters the full list in the browser. Filtering single API pages instead would give uneven pages and wrong totals.

**The full list is also loaded** for the selected categories, with only the card fields, to build the brand options. This suits about 200 products. A large catalog would need server-side filtering and a brands endpoint.

**No UI library.** Plain CSS and inline SVG icons are enough for two screens.

## Assumptions

- Categories and brands are multi-select. Filters of different types combine with AND, values of one type with OR.
- Brand options come from the products in the selected categories, not narrowed by price or search.
- A selected brand stays selected and visible when categories change, so nothing is removed silently.
- Many products have no brand. They are excluded while a brand is selected and show "Not specified" on the detail page.
- Price inputs apply after a short pause, because the brief asks for immediate updates. The mockup's "Apply" button applies them at once. Bounds are inclusive. If min exceeds max, price is ignored and a warning is shown.
- The header search filters products. The sidebar search narrows the category and brand options.
- The cart and account icons are shown as in the mockup but do nothing, as the brief defines no such features.
- The pagination on the detail page steps through the filtered products. A direct link to a product outside them steps through the whole catalog.
- The filters start open on wide screens and closed on phones. The menu icon on a product page returns to the listing with them open.
- Sorting is not a filter, so "Clear all" keeps it. Changing it returns to page 1, and Previous/Next on the detail page follows it.
- Prices are in USD.

## Improvements with more time

- Show a product count next to each filter option
- Refetch cached data when the window regains focus
- Lazy-load the detail route
- Add end-to-end tests with Playwright and run all checks in CI
- Do a full accessibility audit and add dark mode
