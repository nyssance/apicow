import classNames from "classnames"
import { useAtomValue } from "jotai"
import type { CSSProperties } from "react"

import { selectedFlowAtom } from "../lib/atoms"
import { isRejection } from "../lib/encryptedCard"
import { EncryptedCard } from "./EncryptedCard"
import { EmptyState } from "./FlowBodyViewer"
import { FlowCard } from "./FlowCard"

/**
 * The detail pane: the selected flow's card, or what the pane holds before one is selected. The
 * split's gutter separates it from the list; side by side it sits a little under the header.
 */
export function FlowDetail({ style, sideBySide }: { style?: CSSProperties; sideBySide: boolean }) {
  const flow = useAtomValue(selectedFlowAtom)

  return (
    <div style={style} className={classNames("min-h-0 min-w-0 pb-2", sideBySide ? "pt-3 pr-2" : "px-2")}>
      <div
        className={classNames(
          "x-theme-responsePane",
          "bg-surface border-border-subtle h-full overflow-hidden rounded-md border"
        )}
      >
        {flow == null ? (
          <EmptyState>
            <div className="grid grid-cols-[auto_auto] gap-x-6 gap-y-2 text-left">
              <span>Select a flow</span>
              <Keys keys={["↑", "↓"]} />
              <span>Pause or resume recording</span>
              <Keys keys={["⌘", "R"]} />
              <span>Clear flows</span>
              <Keys keys={["⌘", "⇧", "K"]} />
            </div>
          </EmptyState>
        ) : flow.tunnelled || isRejection(flow) ? (
          <EncryptedCard key={flow.id} flow={flow} />
        ) : (
          <FlowCard flow={flow} listBeside={sideBySide} />
        )}
      </div>
    </div>
  )
}

function Keys({ keys }: { keys: string[] }) {
  return (
    <span className="flex justify-end gap-1">
      {keys.map((k) => (
        <kbd
          key={k}
          className="border-border-subtle text-text-subtle grid h-5 min-w-5 place-items-center rounded-sm border px-1 font-sans text-xs"
        >
          {k}
        </kbd>
      ))}
    </span>
  )
}
