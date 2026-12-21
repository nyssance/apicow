import { t } from "@yaakapp-internal/lib/i18n"
import classNames from "classnames"

import { useKeyValue } from "../../hooks/useKeyValue"
import { BulkPairEditor } from "./BulkPairEditor"
import { IconButton } from "./IconButton"
import type { PairEditorProps } from "./PairEditor"
import { PairEditor } from "./PairEditor"

interface Props extends PairEditorProps {
  preferenceName: string
  forcedEnvironmentId?: string
}

export function PairOrBulkEditor({ preferenceName, ...props }: Props) {
  const { value: useBulk, set: setUseBulk } = useKeyValue<boolean>({
    namespace: "global",
    key: ["bulk_edit", preferenceName],
    fallback: false
  })

  return (
    <div className="group/wrapper relative h-full w-full">
      {useBulk ? <BulkPairEditor {...props} /> : <PairEditor {...props} />}
      <div className="absolute right-0 bottom-0">
        <IconButton
          size="sm"
          variant="border"
          title={useBulk ? t("Enable form edit") : t("Enable bulk edit")}
          className={classNames(
            "opacity-0 shadow transition-opacity group-hover:opacity-80 hover:opacity-100!",
            "bg-surface hover:text group-hover/wrapper:opacity-100"
          )}
          onClick={() => setUseBulk((b) => !b)}
          icon={useBulk ? "table" : "file_code"}
        />
      </div>
    </div>
  )
}
