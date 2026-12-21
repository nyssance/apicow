import { t } from "@yaakapp-internal/lib/i18n"
import type { ReactNode } from "react"

import { IconButton } from "../IconButton"
import {
  SettingRow,
  SettingRowBoolean,
  SettingRowSelect,
  SettingSelectControl,
  SettingsList,
  SettingsSection,
  SettingValue
} from "./SettingRow"
import { SettingsPage } from "./SettingsPage"
import type { SettingsCallbacks, SettingsValues, SettingsView } from "./types"

export interface SettingsGeneralProps {
  view: SettingsView
  callbacks: SettingsCallbacks
  /** Shown under the heading, like the client's commercial-use banner */
  banner?: ReactNode
  /** Sections only this app has, shown before App Info */
  extraSections?: ReactNode
}

export function SettingsGeneral({ view, callbacks, banner, extraSections }: SettingsGeneralProps) {
  const { app, values } = view
  return (
    <SettingsPage
      title={t("General")}
      description={t("Configure general settings for update behavior and more.")}
      banner={banner}
    >
      <SettingsList className="space-y-8">
        {view.updates != null && <SettingsUpdatesSection view={view} callbacks={callbacks} />}

        {view.feedbackPrompts && (
          <SettingsSection title={t("Feedback")}>
            <SettingRowBoolean
              title={t("Prompt for feedback")}
              description={t("Show rare one-time prompts asking how new features are working.")}
              checked={values.promptFeedback}
              onChange={(promptFeedback) => callbacks.onChange({ promptFeedback })}
            />
          </SettingsSection>
        )}

        {extraSections}

        <SettingsSection title={t("App Info")}>
          <SettingRow title={t("Version")} description={t("Current {{p0}} version.", { p0: app.name })}>
            <SettingValue value={app.version} />
          </SettingRow>
          <SettingRow
            title={t("Data Directory")}
            description={t("Where {{p0}} stores application data.", { p0: app.name })}
            controlClassName="min-w-0 max-w-[min(42rem,55vw)] gap-2"
          >
            <SettingValue
              value={app.dataDir}
              actions={[
                {
                  title: app.revealPathLabel,
                  icon: "folder_open",
                  onClick: () => callbacks.onRevealPath(app.dataDir)
                }
              ]}
            />
          </SettingRow>
          <SettingRow
            title={t("Logs Directory")}
            description={t("Where {{p0}} writes application logs.", { p0: app.name })}
            controlClassName="min-w-0 max-w-[min(42rem,55vw)] gap-2"
          >
            <SettingValue
              value={app.logDir}
              actions={[
                {
                  title: app.revealPathLabel,
                  icon: "folder_open",
                  onClick: () => callbacks.onRevealPath(app.logDir)
                }
              ]}
            />
          </SettingRow>
        </SettingsSection>
      </SettingsList>
    </SettingsPage>
  )
}

/** Honor either opt-out from when checks and downloads were separate settings. */
export function automaticUpdatesEnabled(values: SettingsValues) {
  return values.autoupdate && values.autoDownloadUpdates
}

/** The update channel, background updates, and the check button */
export function SettingsUpdatesSection({
  view,
  callbacks
}: {
  view: Pick<SettingsView, "app" | "values" | "updates">
  callbacks: Pick<SettingsCallbacks, "onChange" | "onCheckForUpdates">
}) {
  const { app, values } = view
  const automatic = automaticUpdatesEnabled(values)
  return (
    <SettingsSection title={t("Updates")}>
      <SettingRow
        title={t("Update Channel")}
        description={t("Choose whether {{p0}} should use stable releases or beta releases.", { p0: app.name })}
      >
        <div className="grid grid-cols-[12rem_auto] gap-1">
          <SettingSelectControl
            name="updateChannel"
            label={t("Update Channel")}
            selectClassName="w-full!"
            value={values.updateChannel}
            onChange={(updateChannel) => callbacks.onChange({ updateChannel })}
            options={[
              { label: t("Stable"), value: "stable" },
              { label: t("Beta"), value: "beta" }
            ]}
          />
          <IconButton
            variant="border"
            size="sm"
            title={t("Check for updates")}
            icon="refresh"
            spin={view.updates?.checking ?? false}
            onClick={() => callbacks.onCheckForUpdates()}
          />
        </div>
      </SettingRow>

      <SettingRowSelect
        title={t("Updates")}
        description={
          automatic
            ? "Check for and download updates in the background. Ask before installing."
            : "Only check for updates when requested."
        }
        name="autoupdate"
        value={automatic ? "auto" : "manual"}
        onChange={(v) => callbacks.onChange({ autoupdate: v === "auto", autoDownloadUpdates: v === "auto" })}
        options={[
          { label: t("Automatic"), value: "auto" },
          { label: t("Manual"), value: "manual" }
        ]}
      />

      {view.updates?.notificationsSetting !== false && (
        <SettingRowBoolean
          title={t("Check for notifications")}
          description={t("Periodically ping Yaak servers to check for relevant notifications.")}
          checked={values.checkNotifications}
          onChange={(checkNotifications) => callbacks.onChange({ checkNotifications })}
        />
      )}

      <SettingRowBoolean
        title={t("Send anonymous usage statistics")}
        description={t("{{p0}} is local-first and does not collect analytics or usage data.", { p0: app.name })}
        disabled
        checked={false}
        onChange={() => {}}
      />
    </SettingsSection>
  )
}
