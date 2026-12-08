import { useGetCategoriesQuery } from '../../store/productsApi'
import { CheckboxGroup } from './CheckboxGroup'

interface Props {
  search: (label: string) => boolean
  selected: string[]
  onChange: (categories: string[]) => void
}

export function CategoryFilter({ search, selected, onChange }: Props) {
  const { data, isFetching, refetch } = useGetCategoriesQuery()

  if (!data && isFetching) return <p className="filter hint">Loading categories…</p>
  if (!data) {
    return (
      <div className="filter" role="alert">
        <p className="hint">Couldn’t load categories.</p>
        <button type="button" className="button" onClick={refetch}>
          Retry categories
        </button>
      </div>
    )
  }

  return (
    <CheckboxGroup
      legend="Categories"
      options={data.filter(({ name }) => search(name)).map(({ slug, name }) => ({ value: slug, label: name }))}
      selected={selected}
      onChange={onChange}
    />
  )
}
