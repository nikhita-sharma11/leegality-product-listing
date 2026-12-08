export function Rating({ value }: { value: number }) {
  return (
    <span className="rating" role="img" aria-label={`Rated ${value.toFixed(1)} out of 5`}>
      <span className="stars" style={{ '--fill': `${(value / 5) * 100}%` } as React.CSSProperties} />
      <span aria-hidden="true">({value.toFixed(1)})</span>
    </span>
  )
}
