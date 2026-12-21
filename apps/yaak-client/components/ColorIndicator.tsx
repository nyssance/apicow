import classNames from "classnames"
import type { CSSProperties } from "react"

interface Props {
  color: string | null
  onClick?: () => void
  className?: string
}

export function ColorIndicator({ color, onClick, className }: Props) {
  const style: CSSProperties = { backgroundColor: color ?? undefined }
  const finalClassName = classNames(
    className,
    "mr-1.5 inline-block h-[0.75em] w-[0.75em] shrink-0 rounded-full border border-transparent"
  )

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        style={style}
        className={classNames(finalClassName, "hover:border-text")}
      />
    )
  }
  return <span style={style} className={finalClassName} />
}
