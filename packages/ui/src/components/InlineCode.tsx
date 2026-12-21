import classNames from "classnames"
import type { HTMLAttributes } from "react"

export function InlineCode({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <code
      className={classNames(
        className,
        "text-shrink bg-surface-highlight border-border-subtle grow-0 border font-mono",
        "text rounded-sm px-1.5 py-0.5 wrap-break-word shadow-inner"
      )}
      {...props}
    />
  )
}
