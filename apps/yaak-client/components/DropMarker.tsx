import classNames from "classnames"
import type { CSSProperties } from "react"
import { memo } from "react"

interface Props {
  className?: string
  style?: CSSProperties
  orientation?: "horizontal" | "vertical"
}

export const DropMarker = memo(
  function DropMarker({ className, style, orientation = "horizontal" }: Props) {
    return (
      <div
        style={style}
        className={classNames(
          className,
          "pointer-events-none absolute z-50",
          orientation === "horizontal" && "w-full",
          orientation === "vertical" && "top-0 bottom-0 w-0"
        )}
      >
        <div
          className={classNames(
            "bg-primary absolute rounded-full",
            orientation === "horizontal" && "right-2 bottom-[-0.1rem] left-2 h-[0.2rem]",
            orientation === "vertical" && "top-0 bottom-0 left-[-0.1rem] w-[0.2rem]"
          )}
        />
      </div>
    )
  },
  () => true
)
