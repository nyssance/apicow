import { getLocale, localeStorageKey, t } from "@yaakapp-internal/lib/i18n"
import { flushAllModelWrites, settingsAtom } from "@yaakapp-internal/models"
import { SettingRowSelect, SettingsGeneral as SharedSettingsGeneral, SettingsSection } from "@yaakapp-internal/ui"
import { useAtomValue } from "jotai"

import { useSettingsView } from "../../hooks/useSettingsView"
import { DismissibleBanner } from "../core/DismissibleBanner"

const WORKSPACE_SETTINGS_MOVED_AT = "2026-06-30"

export function SettingsGeneral() {
  const settings = useAtomValue(settingsAtom)
  const bound = useSettingsView()

  if (settings == null || bound == null) {
    return null
  }

  const showWorkspaceSettingsMovedBanner = settings.createdAt.slice(0, 10) < WORKSPACE_SETTINGS_MOVED_AT

  return (
    <SharedSettingsGeneral
      view={bound.view}
      callbacks={bound.callbacks}
      extraSections={
        <>
          <SettingsSection title={t("Language")}>
            <SettingRowSelect
              title={t("Language")}
              description={t("Choose the interface language. Changes apply after reloading this window.")}
              name="interfaceLanguage"
              value={getLocale()}
              options={[
                { label: "简体中文", value: "zh-CN" },
                { label: "English", value: "en" }
              ]}
              onChange={async (value) => {
                if (value !== "zh-CN" && value !== "en") return
                await flushAllModelWrites()
                localStorage.setItem(localeStorageKey, value)
                window.location.reload()
              }}
            />
          </SettingsSection>
          {showWorkspaceSettingsMovedBanner && (
            <DismissibleBanner
              id="workspace-settings-moved-2026-06-30"
              color="info"
              className="mr-auto w-full max-w-xl p-4"
            >
              <p>
                {t("Workspace specific settings have moved to")} <b>{t("Workspace Settings")}</b>
                {t(", accessible from the workspace switcher menu.")}
              </p>
            </DismissibleBanner>
          )}
        </>
      }
    />
  )
}
