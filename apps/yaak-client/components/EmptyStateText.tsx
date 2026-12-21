import classNames from "classnames"
import type { ReactNode } from "react"

interface Props {
  children: ReactNode
  className?: string
  wrapperClassName?: string
}

export function EmptyStateText({ children, className, wrapperClassName }: Props) {
  return (
    <div className={classNames("h-full w-full pb-2", wrapperClassName)}>
      <div
        className={classNames(
          className,
          "border-border-subtle rounded-lg border border-dashed",
          "text-text-subtlest flex h-full items-center justify-center py-2 italic"
        )}
      >
        {children}
      </div>
    </div>
  )
}
