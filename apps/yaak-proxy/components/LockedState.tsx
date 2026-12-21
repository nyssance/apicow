import type { ProxyLock } from "@yaakapp-internal/proxy-lib"
import { Button, Icon, LoadingIcon } from "@yaakapp-internal/ui"
import { useAtomValue } from "jotai"

import { useRpcMutation } from "../hooks/useRpcMutation"
import { encryptingPercent } from "../lib/encrypting"
import { lockedLine } from "../lib/locked"
import { proxyStateAtom } from "../lib/store"
import { getOsType } from "../lib/tauri"

/**
 * Over the list and the detail pane while captured traffic can't be read: its key is
 * unavailable, or traffic from before encryption is being encrypted. Retry reads the key again
 * and opens it.
 */
export function LockedState({ lock }: { lock: ProxyLock }) {
  const proxyState = useAtomValue(proxyStateAtom)
  const retry = useRpcMutation("take_over")
  const encrypting = encryptingPercent(proxyState)

  return (
    <div className="grid h-full place-items-center px-10 pb-16">
      <div className="flex max-w-[28rem] flex-col items-center gap-2 text-center">
        {encrypting != null ? (
          <LoadingIcon size="lg" className="text-text-subtle mb-1" />
        ) : (
          <Icon icon="lock" size="lg" className="text-text-subtle mb-1" />
        )}
        <div className="text-lg font-semibold whitespace-nowrap">
          {encrypting != null ? (
            <>
              Encrypting recorded traffic,{" "}
              {/* Sized for "100%" and right-aligned, so the centred line never changes width as
                  the number ticks: a changing width re-rasterizes every glyph at a new
                  sub-pixel offset, and the line shakes */}
              <span className="inline-block w-[4.5ch] text-right tabular-nums">{encrypting}</span>
            </>
          ) : (
            "Traffic is locked"
          )}
        </div>
        <div className="text-text-subtle text-sm">
          {encrypting != null ? "Earlier traffic shows here once it's encrypted." : lockedLine(lock, getOsType())}
        </div>
        {encrypting == null && (
          <Button
            size="xs"
            variant="border"
            className="mt-2"
            isLoading={retry.isPending}
            onClick={() => retry.mutate({})}
          >
            Retry
          </Button>
        )}
        {encrypting == null && retry.error != null && <div className="text-danger text-xs">{retry.error.message}</div>}
      </div>
    </div>
  )
}
