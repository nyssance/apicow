import type { WebsocketRequest } from "@yaakapp-internal/models"
import { SplitLayout } from "@yaakapp-internal/ui"
import classNames from "classnames"
import { useAtomValue } from "jotai"
import type { CSSProperties } from "react"

import { activeWorkspaceAtom } from "../hooks/useActiveWorkspace"
import { workspaceLayoutAtom } from "../lib/atoms"
import { WebsocketRequestPane } from "./WebsocketRequestPane"
import { WebsocketResponsePane } from "./WebsocketResponsePane"

interface Props {
  activeRequest: WebsocketRequest
  style: CSSProperties
}

export function WebsocketRequestLayout({ activeRequest, style }: Props) {
  const workspaceLayout = useAtomValue(workspaceLayoutAtom)
  const activeWorkspace = useAtomValue(activeWorkspaceAtom)
  const wsId = activeWorkspace?.id ?? "n/a"
  return (
    <SplitLayout
      storageKey={`websocket_layout::${wsId}`}
      className="gap-1.5 p-3"
      layout={workspaceLayout}
      style={style}
      firstSlot={({ orientation, style }) => (
        <WebsocketRequestPane style={style} activeRequest={activeRequest} fullHeight={orientation === "horizontal"} />
      )}
      secondSlot={({ style }) => (
        <div
          style={style}
          className={classNames(
            "x-theme-responsePane",
            "grid h-full max-h-full grid-cols-1 grid-rows-[minmax(0,1fr)]",
            "bg-surface border-border-subtle rounded-md border",
            "relative shadow"
          )}
        >
          <WebsocketResponsePane activeRequest={activeRequest} />
        </div>
      )}
    />
  )
}
