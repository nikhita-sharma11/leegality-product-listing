import { Outlet, ScrollRestoration } from 'react-router'
import { Header } from './Header'

export function Layout() {
  return (
    <>
      <Header />
      <main className="container">
        <Outlet />
      </main>
      <ScrollRestoration />
    </>
  )
}
