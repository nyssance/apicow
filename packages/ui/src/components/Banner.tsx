import classNames from "classnames"
import type { ReactNode } from "react"

export interface BannerProps {
  children: ReactNode
  className?: string
  color?: "primary" | "secondary" | "success" | "notice" | "warning" | "danger" | "info"
}

export function Banner({ children, className, color }: BannerProps) {
  return (
    <div className="grid max-h-full w-auto flex-0 grid-rows-1">
      <div
        className={classNames(
          className,
          color && "bg-surface",
          `x-theme-banner--${color}`,
          "border-border border border-dashed",
          "cursor-auto rounded-lg px-4 py-2 select-auto",
          "text-text overflow-auto",
          "mb-auto" // Don't stretch all the way down if the parent is in grid or flexbox
        )}
      >
        {children}
      </div>
    </div>
  )
}
