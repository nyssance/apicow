import { t } from "@yaakapp-internal/lib/i18n"
import { platform } from "@yaakapp-internal/platform"
import { Icon, LoadingIcon } from "@yaakapp-internal/ui"
import classNames from "classnames"
import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react"

import { Button } from "./core/Button"
import { IconButton } from "./core/IconButton"
import { PathList, splitPath } from "./core/PathList"
import { PlainInput } from "./core/PlainInput"

export interface ImportSourcePath {
  path: string
  kind?: "file" | "folder" | "url"
}

export type ImportSourceDetection =
  | { status: "loading" }
  | { status: "ok"; importer: string }
  | { status: "error"; message: string }

interface Props {
  sources: ImportSourcePath[]
  detections: Record<string, ImportSourceDetection>
  disabled?: boolean
  onAdd: (sources: ImportSourcePath[]) => void
  onRemove: (path: string) => void
  onError: (err: unknown) => void
}

/** A bare hostname is a URL; local paths need an absolute or explicit relative prefix. */
export function isImportFilePath(value: string): boolean {
  return (
    value.startsWith("/") ||
    value.startsWith("./") ||
    value.startsWith("../") ||
    value.startsWith("~/") ||
    value.startsWith("\\\\") ||
    /^[a-zA-Z]:[\\/]/.test(value)
  )
}

/** A typed or prefilled path is a URL unless it looks like a local path; kind is left for the host */
export function toSourcePath(path: string): ImportSourcePath {
  return { path, kind: isImportFilePath(path) ? undefined : "url" }
}

export function ImportSourceList({ sources, detections, disabled, onAdd, onRemove, onError }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [isHovering, setIsHovering] = useState(false)
  const [pathInput, setPathInput] = useState("")
  const [showPathInput, setShowPathInput] = useState(false)
  const pathInputRef = useRef<{ focus: () => void }>(null)
  const trimmedPath = pathInput.trim()

  const openPathInput = () => {
    setShowPathInput(true)
    // The add-row menu hands focus back to its trigger as it closes, on a timer, so focus after it
    setTimeout(() => pathInputRef.current?.focus(), 50)
  }

  const closePathInput = () => {
    setPathInput("")
    setShowPathInput(false)
  }

  const addPath = () => {
    if (!trimmedPath || disabled) return
    onAdd([toSourcePath(trimmedPath)])
    closePathInput()
  }

  useEffect(() => {
    if (disabled) return
    return platform.window.onDragDrop((event) => {
      if (event.type === "leave") {
        setIsHovering(false)
        return
      }
      const rect = ref.current?.getBoundingClientRect()
      const { x, y } = event.position
      const isOver = rect != null && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom
      if (event.type === "drop") {
        if (isOver) onAdd(event.paths.map((path) => ({ path })))
        setIsHovering(false)
      } else {
        setIsHovering(isOver)
      }
    })
  }, [disabled, onAdd])

  const pick = async (directory: boolean) => {
    try {
      const selected = await platform.dialog.open({
        title: directory ? t("Select Import Folder") : t("Select Import Files"),
        multiple: true,
        directory
      })
      if (selected == null) return
      onAdd(selected.map((path) => ({ path, kind: directory ? "folder" : "file" })))
    } catch (err) {
      onError(err)
    }
  }

  const handlePathKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      event.preventDefault()
      addPath()
    } else if (event.key === "Escape") {
      event.stopPropagation()
      closePathInput()
    }
  }

  const pathInputEl = (
    <PlainInput
      ref={pathInputRef}
      label={t("URL or file path")}
      hideLabel
      size="sm"
      autoFocus
      disabled={disabled}
      placeholder={t("Paste a URL or a file path")}
      onChange={setPathInput}
      onKeyDownCapture={handlePathKeyDown}
      rightSlot={
        <div className="my-1 mr-1 flex items-center gap-1">
          {trimmedPath !== "" && (
            <Button size="xs" variant="border" onClick={addPath}>
              {t("Add")}
            </Button>
          )}
          <IconButton size="xs" icon="x" title={t("Cancel")} onClick={closePathInput} />
        </div>
      }
    />
  )

  if (sources.length === 0) {
    return (
      <div className="flex flex-1 flex-col gap-2">
        <div
          ref={ref}
          className={classNames(
            "text-text-subtle flex min-h-28 flex-1 flex-col items-center justify-center gap-2 rounded-lg border px-4 py-5 text-center",
            isHovering ? "border-notice bg-surface-highlight" : "border-border border-dashed"
          )}
        >
          <Icon icon="folder_input" className="text-text-subtlest mb-1 h-10! w-10!" />
          {isHovering ? (
            <span>{t("Drop to add")}</span>
          ) : (
            <span>
              {t("Choose")}{" "}
              <InlineButton disabled={disabled} onClick={() => pick(false)}>
                {t("Files")}
              </InlineButton>
              {t(", a")}{" "}
              <InlineButton disabled={disabled} onClick={() => pick(true)}>
                {t("folder")}
              </InlineButton>
              {t(", or a")}{" "}
              <InlineButton disabled={disabled} onClick={openPathInput}>
                URL
              </InlineButton>
              {t(", or drag them here")}
            </span>
          )}
          <span className="text-text-subtlest text-xs">
            {t("Supports OpenAPI, Swagger, Postman, Insomnia, Bruno, curl, and Yaak exports")}
          </span>
        </div>
        {showPathInput && pathInputEl}
      </div>
    )
  }

  return (
    <PathList
      ref={ref}
      hovering={isHovering}
      disabled={disabled}
      onRemove={onRemove}
      addLabel={t("Add files, a folder, or a URL")}
      addHint={t("or drop them here")}
      addItems={[
        { label: t("Files"), icon: "file", onSelect: () => pick(false) },
        { label: t("Folder"), icon: "folder", onSelect: () => pick(true) },
        { label: t("URL or file path"), icon: "globe", onSelect: openPathInput }
      ]}
      items={sources.map((source) => {
        const detection = detections[source.path]
        return {
          path: source.path,
          icon: sourceIcon(source),
          failed: detection?.status === "error",
          subtitle: <DetectionSubtitle path={source.path} detection={detection} />
        }
      })}
    >
      {showPathInput && pathInputEl}
    </PathList>
  )
}

function DetectionSubtitle({ path, detection }: { path: string; detection: ImportSourceDetection | undefined }) {
  const { parent } = splitPath(path)
  if (detection?.status === "loading") {
    return (
      <>
        <LoadingIcon size="xs" />
        {t("Detecting format")}
      </>
    )
  }
  if (detection?.status === "error") return detection.message
  return (
    <>
      {detection?.status === "ok" && <span>{detection.importer}</span>}
      {detection?.status === "ok" && parent !== "" && <span>·</span>}
      {parent !== "" && <span className="truncate font-mono">{parent}</span>}
    </>
  )
}

function sourceIcon({ kind }: ImportSourcePath) {
  switch (kind) {
    case "url":
      return "globe"
    case "folder":
      return "folder"
    case "file":
      return "file"
    case undefined:
      return "import"
  }
}

export function InlineButton({
  children,
  disabled,
  onClick
}: {
  children: ReactNode
  disabled?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      className="hocus:decoration-current disabled:opacity-disabled underline decoration-current/40 underline-offset-3"
      onClick={onClick}
    >
      {children}
    </button>
  )
}
