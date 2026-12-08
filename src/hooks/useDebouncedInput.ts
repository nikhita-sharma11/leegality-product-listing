import { useEffect, useLayoutEffect, useRef, useState } from 'react'

export function useDebouncedInput(value: string, commit: (next: string) => void, delay = 400) {
  const [draft, setDraft] = useState(value)
  const [synced, setSynced] = useState(value)
  if (value !== synced) {
    setSynced(value)
    setDraft(value)
  }

  const commitRef = useRef(commit)
  useLayoutEffect(() => {
    commitRef.current = commit
  })

  useEffect(() => {
    if (draft === value) return
    const timer = setTimeout(() => commitRef.current(draft), delay)
    return () => clearTimeout(timer)
  }, [draft, value, delay])

  const flush = () => commitRef.current(draft)

  return { draft, setDraft, flush }
}
