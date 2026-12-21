import classNames from "classnames"
import { format } from "date-fns"
import type { ReactNode } from "react"

interface EventViewerRowProps {
  isActive: boolean
  onClick: () => void
  icon: ReactNode
  content: ReactNode
  timestamp?: string
}

export function EventViewerRow({ isActive, onClick, icon, content, timestamp }: EventViewerRowProps) {
  return (
    <div className="px-1">
      <button
        type="button"
        onClick={onClick}
        className={classNames(
          "grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 text-left",
          "h-xs text-editor group focus:text-text cursor-default rounded-sm px-1.5 font-mono focus:outline-hidden",
          isActive && "bg-surface-active text-text!",
          "text-text-subtle hover:text"
        )}
      >
        {icon}
        <div className="w-full truncate">{content}</div>
        {timestamp && <div className="opacity-50">{format(`${timestamp}Z`, "HH:mm:ss.SSS")}</div>}
      </button>
    </div>
  )
}
