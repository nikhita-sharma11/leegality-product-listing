import { useEffect } from 'react'
import { useSearchParams } from 'react-router'
import { toSearchParams, type Filters } from '../lib/filters'

export function useSyncFiltersToUrl(filters: Filters) {
  const [params, setParams] = useSearchParams()
  const target = toSearchParams(filters).toString()

  useEffect(() => {
    if (params.toString() !== target) setParams(target, { replace: true, preventScrollReset: true })
  }, [params, target, setParams])
}
