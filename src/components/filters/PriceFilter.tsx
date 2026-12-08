import { useDebouncedInput } from '../../hooks/useDebouncedInput'

function usePriceInput(value: number | null, onChange: (value: number | null) => void) {
  const input = useDebouncedInput(value === null ? '' : String(value), (next) => {
    const parsed = next === '' || next === '.' ? null : Number(next)
    if (parsed !== value) onChange(parsed)
  })

  return {
    flush: input.flush,
    props: {
      type: 'text',
      inputMode: 'decimal' as const,
      value: input.draft,
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
        if (/^\d*\.?\d*$/.test(event.target.value)) input.setDraft(event.target.value)
      },
    },
  }
}

interface Props {
  min: number | null
  max: number | null
  invalid: boolean
  onChange: (patch: { minPrice?: number | null; maxPrice?: number | null }) => void
}

export function PriceFilter({ min, max, invalid, onChange }: Props) {
  const minInput = usePriceInput(min, (minPrice) => onChange({ minPrice }))
  const maxInput = usePriceInput(max, (maxPrice) => onChange({ maxPrice }))

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        minInput.flush()
        maxInput.flush()
      }}
    >
      <fieldset className="filter">
        <legend>Price Range</legend>
        <div className="price">
          <input {...minInput.props} aria-label="Min price" placeholder="Min" />
          <input {...maxInput.props} aria-label="Max price" placeholder="Max" />
        </div>
        <button type="submit" className="button primary">
          Apply
        </button>
        {invalid && (
          <p className="warning" role="alert">
            Min is higher than max, so price is not applied.
          </p>
        )}
      </fieldset>
    </form>
  )
}
