const VISIBLE = 5

export function pageItems(current: number, total: number): number[] {
  const start = Math.max(1, Math.min(current - Math.floor(VISIBLE / 2), total - VISIBLE + 1))
  return Array.from({ length: Math.min(VISIBLE, total) }, (_, index) => start + index)
}
