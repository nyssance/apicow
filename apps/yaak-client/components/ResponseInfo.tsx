import { t } from "@yaakapp-internal/lib/i18n"
import type { HttpResponse } from "@yaakapp-internal/models"
import { platform } from "@yaakapp-internal/platform"
import { KeyValueRows } from "@yaakapp-internal/ui"

import { IconButton } from "./core/IconButton"
import { KeyValueRow } from "./core/KeyValueRow"

interface Props {
  response: HttpResponse
}

export function ResponseInfo({ response }: Props) {
  return (
    <div className="h-full overflow-auto pb-4">
      <KeyValueRows>
        <KeyValueRow labelColor="info" label={t("Version")}>
          {response.version ?? <span className="text-text-subtlest">--</span>}
        </KeyValueRow>
        <KeyValueRow labelColor="info" label={t("Remote Address")}>
          {response.remoteAddr ?? <span className="text-text-subtlest">--</span>}
        </KeyValueRow>
        <KeyValueRow
          labelColor="info"
          label={
            <div className="flex items-center">
              URL
              <IconButton
                iconSize="sm"
                className="ml-1 inline-block h-auto! w-auto opacity-50 hover:opacity-100"
                icon="external_link"
                onClick={() => platform.openUrl(response.url)}
                title={t("Open in browser")}
              />
            </div>
          }
        >
          {
            <div className="flex">
              <span className="cursor-text select-text">{response.url}</span>
            </div>
          }
        </KeyValueRow>
      </KeyValueRows>
    </div>
  )
}
