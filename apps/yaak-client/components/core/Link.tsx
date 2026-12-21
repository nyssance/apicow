import { Link as RouterLink } from "@tanstack/react-router"
import { t } from "@yaakapp-internal/lib/i18n"
import { platform } from "@yaakapp-internal/platform"
import { ExternalLink } from "@yaakapp-internal/ui"
import classNames from "classnames"
import type { HTMLAttributes } from "react"

import { isUpstreamProductUrl, productLinks } from "../../lib/productLinks"

interface Props extends HTMLAttributes<HTMLAnchorElement> {
  href: string
  noUnderline?: boolean
}

/** Opens a link outside the app */
export function openExternalUrl(href: string) {
  void platform.openUrl(href)
}

export function Link({ href, children, noUnderline, className, ...other }: Props) {
  if (isUpstreamProductUrl(href)) return <span className={className}>{children}</span>

  const isExternal = href.match(/^https?:\/\//)

  if (isExternal) {
    return (
      <ExternalLink href={href} noUnderline={noUnderline} onOpen={openExternalUrl} className={className} {...other}>
        {children}
      </ExternalLink>
    )
  }

  className = classNames(
    className,
    "relative",
    "group inline-flex items-center hover:underline",
    !noUnderline && "underline"
  )

  return (
    <RouterLink to={href} className={className} {...other}>
      {children}
    </RouterLink>
  )
}

export function FeedbackLink() {
  return <Link href={productLinks.feedback}>{t("Feedback")}</Link>
}
