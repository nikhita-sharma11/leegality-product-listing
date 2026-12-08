import { parseSort, SORT_OPTIONS } from '../lib/sort'
import { filtersChanged } from '../store/filtersSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'

export function SortSelect() {
  const sort = useAppSelector((state) => state.filters.sort)
  const dispatch = useAppDispatch()

  return (
    <label className="sort">
      Sort by
      <select value={sort} onChange={(event) => dispatch(filtersChanged({ sort: parseSort(event.target.value) }))}>
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}
