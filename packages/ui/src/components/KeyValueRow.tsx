import classNames from "classnames"
import type { HTMLAttributes, ReactElement, ReactNode } from "react"

import { CopyIconButton } from "./CopyIconButton"

interface Props {
  children:
    | ReactElement<HTMLAttributes<HTMLTableColElement>>
    | (ReactElement<HTMLAttributes<HTMLTableColElement>> | null)[]
  selectable?: boolean
}

export function KeyValueRows({ children, selectable }: Props) {
  const childArray = Array.isArray(children) ? children.filter(Boolean) : [children]
  return (
    <table
      className={classNames(
        "text-editor mb-auto w-full min-w-0 font-mono",
        selectable && "[&_td]:cursor-auto [&_td]:select-auto [&_td_*]:cursor-auto [&_td_*]:select-auto"
      )}
    >
      <tbody className="divide-surface-highlight divide-y">
        {childArray.map((child, i) => (
          // oxlint-disable-next-line react/no-array-index-key
          <tr key={i}>{child}</tr>
        ))}
      </tbody>
    </table>
  )
}

export interface KeyValueRowProps {
  label: ReactNode
  children: ReactNode
  rightSlot?: ReactNode
  leftSlot?: ReactNode
  align?: "top" | "middle"
  labelClassName?: string
  labelColor?: "secondary" | "primary" | "info"
  enableCopy?: boolean
  copyText?: string
  /** Copies a value for `enableCopy`, which shows no button without it */
  copy?: (text: string) => void
}

export function KeyValueRow({
  label,
  children,
  rightSlot,
  leftSlot,
  align = "top",
  labelColor = "secondary",
  labelClassName,
  enableCopy,
  copyText,
  copy
}: KeyValueRowProps) {
  const textToCopy = copyText ?? (typeof children === "string" || typeof children === "number" ? `${children}` : null)
  const copyTitle = typeof label === "string" || typeof label === "number" ? `Copy ${label}` : "Copy value"
  const resolvedRightSlot =
    rightSlot ??
    (enableCopy && copy != null && textToCopy != null ? (
      <CopyIconButton
        text={textToCopy}
        copy={copy}
        className="text-text-subtle"
        size="2xs"
        title={copyTitle}
        iconSize="sm"
      />
    ) : null)

  return (
    <>
      <td
        className={classNames(
          "h-full max-w-40 py-0.5 pr-2 select-none",
          align === "top" && "align-top",
          align === "middle" && "align-middle",
          labelClassName,
          labelColor === "primary" && "text-primary",
          labelColor === "secondary" && "text-text-subtle",
          labelColor === "info" && "text-info"
        )}
      >
        <span className="cursor-text select-text">{label}</span>
      </td>
      <td
        className={classNames(
          "max-w-60 py-0.5 break-all select-none",
          align === "top" && "align-top",
          align === "middle" && "align-middle"
        )}
      >
        <div className="grid max-h-48 cursor-text grid-cols-[auto_minmax(0,1fr)_auto] overflow-y-auto select-text">
          {leftSlot ?? <span aria-hidden />}
          {children}
          {resolvedRightSlot ? <div className="ml-1.5">{resolvedRightSlot}</div> : <span aria-hidden />}
        </div>
      </td>
    </>
  )
}
