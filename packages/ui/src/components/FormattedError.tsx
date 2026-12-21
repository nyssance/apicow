import classNames from "classnames"
import type { ReactNode } from "react"

interface Props {
  children: ReactNode
  className?: string
}

export function FormattedError({ children, className }: Props) {
  return (
    <pre
      className={classNames(
        className,
        "cursor-text select-auto",
        "**:cursor-text **:select-auto",
        "bg-surface-highlight w-full rounded-sm p-3 font-mono text-sm",
        "border-danger overflow-x-auto border border-dashed whitespace-pre-wrap"
      )}
    >
      {children}
    </pre>
  )
}
