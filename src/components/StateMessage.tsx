import type { ReactNode } from 'react'

interface Props {
  title: string
  children?: ReactNode
  action?: { label: string; onClick: () => void }
  isError?: boolean
}

export function StateMessage({ title, children, action, isError }: Props) {
  return (
    <div className="state" role={isError ? 'alert' : 'status'}>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {action && (
        <button type="button" className="button" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  )
}
