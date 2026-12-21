import classNames from "classnames"
import type { HTMLAttributes } from "react"

import { useEditorHost } from "./EditorHost"
import { Icon } from "./Icon"

export interface ExternalLinkProps extends HTMLAttributes<HTMLAnchorElement> {
  href: string
  noUnderline?: boolean
  /** Opens the link; defaults to the host's `openUrl`, then a new browser tab */
  onOpen?: (href: string) => void
}

/** A link that leaves the app, marked with an external-link icon */
export function ExternalLink({ href, children, noUnderline, className, onOpen, ...other }: ExternalLinkProps) {
  const host = useEditorHost()
  const open = onOpen ?? host.openUrl

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => {
        if (open == null) return
        e.preventDefault()
        open(href)
      }}
      className={classNames(
        className,
        "relative",
        "group inline-flex items-center hover:underline",
        !noUnderline && "underline"
      )}
      {...other}
    >
      <span className="pr-5">{children}</span>
      <Icon
        className="absolute top-[0.3em] right-0.5 inline opacity-70 group-hover:opacity-100"
        size="xs"
        icon="external_link"
      />
    </a>
  )
}
