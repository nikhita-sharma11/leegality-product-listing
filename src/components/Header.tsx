import { useLocation, useNavigate } from 'react-router'
import { useDebouncedInput } from '../hooks/useDebouncedInput'
import { filtersChanged } from '../store/filtersSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { sidebarOpened, sidebarToggled } from '../store/uiSlice'
import { Icon } from './Icon'

function SearchBox() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const query = useAppSelector((state) => state.filters.query)
  const onListing = pathname === '/'

  const search = (next: string) => {
    if (next !== query) dispatch(filtersChanged({ query: next }))
    if (!onListing) navigate('/')
  }

  const { draft, setDraft } = useDebouncedInput(onListing ? query : '', (next) => onListing && search(next))

  return (
    <form
      role="search"
      className="field search"
      onSubmit={(event) => {
        event.preventDefault()
        search(draft)
      }}
    >
      <Icon name="search" />
      <input
        type="search"
        aria-label="Search products"
        placeholder="Search products…"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
      />
    </form>
  )
}

function MenuButton() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const open = useAppSelector((state) => state.ui.sidebarOpen)
  const onListing = pathname === '/'

  const handleClick = () => {
    if (onListing) {
      dispatch(sidebarToggled())
    } else {
      dispatch(sidebarOpened())
      navigate('/')
    }
  }

  return (
    <button
      type="button"
      className="icon-button"
      aria-label="Toggle filters"
      aria-controls={onListing ? 'filters' : undefined}
      aria-expanded={onListing ? open : undefined}
      onClick={handleClick}
    >
      <Icon name="menu" />
    </button>
  )
}

export function Header() {
  const { pathname } = useLocation()

  return (
    <header className="header">
      <MenuButton />
      <SearchBox key={pathname} />
      <div className="header-icons">
        <Icon name="cart" label="Cart" />
        <Icon name="account" label="Account" />
        <Icon name="user" label="Profile" />
      </div>
    </header>
  )
}
