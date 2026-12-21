import type { Color } from "@yaakapp-internal/plugins"
import classNames from "classnames"
import type { HTMLAttributes, ReactNode } from "react"
import { forwardRef } from "react"

import { Icon } from "./Icon"
import { LoadingIcon } from "./LoadingIcon"
import { Tooltip } from "./Tooltip"

/** How long the pointer rests on a control before its tooltip shows, in milliseconds */
export const CONTROL_TOOLTIP_DELAY = 300

type ButtonVariant = "border" | "solid" | "input"
type ButtonSize = "2xs" | "xs" | "sm" | "md" | "auto"

export type ButtonProps = Omit<HTMLAttributes<HTMLButtonElement>, "color" | "onChange"> & {
  innerClassName?: string
  color?: Color | "custom" | "default"
  tone?: Color | "default"
  variant?: ButtonVariant
  isLoading?: boolean
  size?: ButtonSize
  justify?: "start" | "center"
  type?: "button" | "submit"
  /** Submit a form the button is not inside, by that form's id */
  form?: string
  forDropdown?: boolean
  disabled?: boolean
  title?: string
  /** Shows `title` in Yaak's tooltip, quickly, rather than the browser's */
  tooltip?: boolean
  leftSlot?: ReactNode
  rightSlot?: ReactNode
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    isLoading,
    className,
    innerClassName,
    children,
    color,
    tone,
    forDropdown,
    type = "button",
    justify = "center",
    size = "md",
    variant = "solid",
    leftSlot,
    rightSlot,
    disabled,
    title,
    tooltip,
    onClick,
    ...props
  }: ButtonProps,
  ref
) {
  const resolvedColor = color ?? tone ?? "default"
  const isDisabled = disabled || isLoading
  const withTooltip = tooltip === true && title != null && title !== ""

  const button = (
    <button
      ref={ref}
      type={type}
      className={classNames(
        className,
        "x-theme-button",
        `x-theme-button--${variant}`,
        `x-theme-button--${variant}--${resolvedColor}`,
        "border",
        "max-w-full min-w-0",
        "hocus:opacity-100",
        "whitespace-nowrap outline-hidden",
        "flex shrink-0 items-center",
        "outline-0",
        isDisabled ? "opacity-disabled pointer-events-none" : "pointer-events-auto",
        justify === "start" && "justify-start",
        justify === "center" && "justify-center",
        size === "md" && "h-md rounded-md px-3",
        size === "sm" && "h-sm rounded-md px-2.5",
        size === "xs" && "h-xs rounded-md px-2 text-sm",
        size === "2xs" && "h-2xs rounded-sm px-2 text-xs",
        size === "auto" && "rounded-md px-3 py-2",
        variant === "solid" && "border-transparent",
        variant === "solid" && resolvedColor === "custom" && "outline-border-focus focus-visible:outline-2",
        variant === "solid" &&
          resolvedColor !== "custom" &&
          "text-text enabled:hocus:text-text enabled:hocus:bg-surface-highlight outline-border-subtle",
        variant === "solid" && resolvedColor !== "custom" && resolvedColor !== "default" && "bg-surface",
        variant === "border" && "border",
        variant === "border" &&
          resolvedColor !== "custom" &&
          "border-border-subtle text-text-subtle enabled:hocus:border-border " +
            "enabled:hocus:bg-surface-highlight enabled:hocus:text-text outline-border-subtler",
        // Chrome of a form input rather than a button: no hover state, and colors resolve from the
        // surrounding x-theme-input rather than a button theme.
        variant === "input" && "border-border text-text"
      )}
      disabled={isDisabled}
      onClick={onClick}
      onDoubleClick={(e) => {
        e.stopPropagation()
      }}
      title={withTooltip ? undefined : title}
      aria-label={withTooltip ? title : undefined}
      {...props}
    >
      {isLoading ? (
        <LoadingIcon size={size === "auto" ? "md" : size} className="mr-1" />
      ) : leftSlot ? (
        <div className="mr-2">{leftSlot}</div>
      ) : null}
      <div className={classNames("w-full truncate", justify === "start" ? "text-left" : "text-center", innerClassName)}>
        {children}
      </div>
      {rightSlot && <div className="ml-1">{rightSlot}</div>}
      {forDropdown && (
        <Icon icon="chevron_down" size={size === "auto" ? "md" : size} className="relative top-[0.1em] -mr-1 ml-1" />
      )}
    </button>
  )

  return withTooltip ? (
    <Tooltip wrap content={title} delay={CONTROL_TOOLTIP_DELAY}>
      {button}
    </Tooltip>
  ) : (
    button
  )
})
