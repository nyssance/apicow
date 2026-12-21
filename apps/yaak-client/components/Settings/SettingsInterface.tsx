import { t } from "@yaakapp-internal/lib/i18n"
import { patchModel, settingsAtom } from "@yaakapp-internal/models"
import { SettingsInterface as SharedSettingsInterface } from "@yaakapp-internal/ui"
import { useAtomValue } from "jotai"

import { activeWorkspaceAtom } from "../../hooks/useActiveWorkspace"
import { useSettingsView } from "../../hooks/useSettingsView"
import { SettingRowSelect, SettingsSection } from "../core/SettingRow"

export function SettingsInterface() {
  const workspace = useAtomValue(activeWorkspaceAtom)
  const settings = useAtomValue(settingsAtom)
  const bound = useSettingsView()

  if (settings == null || workspace == null || bound == null) {
    return null
  }

  return (
    <SharedSettingsInterface
      view={bound.view}
      callbacks={bound.callbacks}
      leadingSections={
        <SettingsSection title={t("Workspaces")}>
          <SettingRowSelect
            title={t("Open workspace behavior")}
            description={t("Choose what happens when opening another workspace.")}
            name="switchWorkspaceBehavior"
            value={
              settings.openWorkspaceNewWindow === true
                ? "new"
                : settings.openWorkspaceNewWindow === false
                  ? "current"
                  : "ask"
            }
            onChange={async (v) => {
              if (v === "current") await patchModel(settings, { openWorkspaceNewWindow: false })
              else if (v === "new") await patchModel(settings, { openWorkspaceNewWindow: true })
              else await patchModel(settings, { openWorkspaceNewWindow: null })
            }}
            options={[
              { label: t("Always ask"), value: "ask" },
              { label: t("Open in current window"), value: "current" },
              { label: t("Open in new window"), value: "new" }
            ]}
          />
        </SettingsSection>
      }
    />
  )
}
