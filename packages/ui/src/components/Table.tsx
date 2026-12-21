import classNames from "classnames"
import type { HTMLAttributes, ReactNode } from "react"

export function Table({
  children,
  className,
  scrollable,
  density = "default",
  style
}: {
  children: ReactNode
  className?: string
  scrollable?: boolean
  /** Compact rows, as dense as the proxy's flow list, for tables of data rather than settings */
  density?: "default" | "compact"
  style?: React.CSSProperties
}) {
  return (
    <div style={style} className={classNames("w-full", scrollable && "h-full overflow-y-auto")}>
      <table
        className={classNames(
          className,
          "mb-auto w-full max-w-full min-w-full text-sm",
          "border-separate border-spacing-0",
          scrollable && "[&_thead]:sticky [&_thead]:top-0 [&_thead]:z-10",
          // Overrides the cells' own padding, which outranks theirs as it names the table too
          density === "compact" && "[&_td]:py-0.5 [&_th]:py-0.5"
        )}
        data-density={density}
      >
        {children}
      </table>
    </div>
  )
}

export function TableBody({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <tbody
      className={classNames(
        className,
        "[&>tr:not(:last-child):not([data-table-spacer])>td]:border-b",
        "[&>tr:not(:last-child):not([data-table-spacer])>td]:border-b-surface-highlight"
      )}
    >
      <tr aria-hidden data-table-spacer className="h-0.5">
        <td className="p-0" colSpan={1000} />
      </tr>
      {children}
    </tbody>
  )
}

export function TableHead({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <thead className={classNames(className, "bg-surface [&_th]:border-b-surface-highlight [&_th]:border-b")}>
      {children}
    </thead>
  )
}

export function TableRow({
  children,
  className,
  ...props
}: {
  children: ReactNode
  className?: string
} & HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr className={className} {...props}>
      {children}
    </tr>
  )
}

export function TableCell({
  children,
  className,
  align = "left"
}: {
  children: ReactNode
  className?: string
  align?: "left" | "center" | "right"
}) {
  return (
    <td
      className={classNames(
        className,
        "py-2 whitespace-nowrap not-first:pl-4",
        align === "left" ? "text-left" : align === "center" ? "text-center" : "text-right"
      )}
    >
      {children}
    </td>
  )
}

export function TruncatedWideTableCell({ children, className }: { children: ReactNode; className?: string }) {
  return <TableCell className={classNames(className, "w-full max-w-0 truncate")}>{children}</TableCell>
}

export function TableHeaderCell({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <th className={classNames(className, "text-text-subtle py-2 text-left whitespace-nowrap not-first:pl-4")}>
      {children}
    </th>
  )
}
