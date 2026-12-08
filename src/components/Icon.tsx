const paths = {
  menu: 'M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z',
  search:
    'M15.5 14h-.8l-.3-.3a6.5 6.5 0 1 0-.7.7l.3.3v.8l5 5 1.5-1.5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z',
  cart: 'M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7.2 14.8l.9-1.8h7.500c.7 0 1.4-.4 1.7-1l3.600-6.500L19.2 4.500H5.2L4.300 2H1v2h2l3.600 7.600L5.200 14c-.7 1.300.2 3 1.800 3h12v-2H7.4z',
  account:
    'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm0 14.200a7.200 7.200 0 0 1-6-3.200c0-2 4-3.100 6-3.100s6 1.100 6 3.100a7.200 7.200 0 0 1-6 3.200z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-2.7 0-8 1.300-8 4v2h16v-2c0-2.700-5.300-4-8-4z',
}

export function Icon({ name, label }: { name: keyof typeof paths; label?: string }) {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <path d={paths[name]} />
    </svg>
  )
}
