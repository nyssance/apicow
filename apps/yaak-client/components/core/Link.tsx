import { Link as RouterLink } from "@tanstack/react-router"
import { t } from "@yaakapp-internal/lib/i18n"
import { platform } from "@yaakapp-internal/platform"
import { Icon } from "@yaakapp-internal/ui"
import classNames from "classnames"
import type { HTMLAttributes } from "react"

import { isUpstreamProductUrl, productLinks } from "../../lib/productLinks"

interface Props extends HTMLAttributes<HTMLAnchorElement> {
  href: string
  noUnderline?: boolean
}

export function Link({ href, children, noUnderline, className, ...other }: Props) {
  if (isUpstreamProductUrl(href)) return <span className={className}>{children}</span>

  const isExternal = href.match(/^https?:\/\//)

  className = classNames(
    className,
    "relative",
    "group inline-flex items-center hover:underline",
    !noUnderline && "underline"
  )

  if (isExternal) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => {
          e.preventDefault()
          void platform.openUrl(href)
        }}
        className={className}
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

  return (
    <RouterLink to={href} className={className} {...other}>
      {children}
    </RouterLink>
  )
}

export function FeedbackLink() {
  return <Link href={productLinks.feedback}>{t("Feedback")}</Link>
}
