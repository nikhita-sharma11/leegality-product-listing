const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })

export const formatPrice = (price: number) => currency.format(price)
export const formatDate = (iso: string) => date.format(new Date(iso))
export const formatSlug = (slug: string) =>
  slug.replace(/(^|-)(\w)/g, (_, dash: string, char: string) => (dash ? ' ' : '') + char.toUpperCase())
