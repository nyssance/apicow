import { t } from "@yaakapp-internal/lib/i18n"
import { Suspense } from "react"

import type { ButtonProps } from "../Button"
import { useEditorHost } from "../EditorHost"
import { Icon, type IconProps } from "../Icon"
import { IconButton } from "../IconButton"
import type { SelectProps } from "../Select"
import { HStack, VStack } from "../Stacks"
import { SettingRowSelect, SettingsList, SettingsSection } from "./SettingRow"
import { SettingsPage } from "./SettingsPage"
import type { SettingsCallbacks, SettingsView } from "./types"

const buttonColors: ButtonProps["color"][] = [
  "primary",
  "info",
  "success",
  "notice",
  "warning",
  "danger",
  "secondary",
  "default"
]

const icons: IconProps["icon"][] = [
  "info",
  "box",
  "update",
  "alert_triangle",
  "arrow_big_right_dash",
  "download",
  "copy",
  "magic_wand",
  "settings",
  "trash",
  "sparkles",
  "pencil",
  "paste",
  "search",
  "send_horizontal"
]

export interface SettingsThemeProps {
  view: SettingsView
  callbacks: SettingsCallbacks
}

export function SettingsTheme({ view, callbacks }: SettingsThemeProps) {
  const { Editor } = useEditorHost()
  const { app, values, themes } = view

  if (themes == null) {
    return null
  }

  const lightThemes: SelectProps<string>["options"] = themes.themes
    .filter((theme) => !theme.dark)
    .map((theme) => ({
      label: theme.label,
      value: theme.id
    }))

  const darkThemes: SelectProps<string>["options"] = themes.themes
    .filter((theme) => theme.dark)
    .map((theme) => ({
      label: theme.label,
      value: theme.id
    }))

  return (
    <SettingsPage title={t("Theme")} description={t("Make {{p0}} your own by selecting a theme.", { p0: app.name })}>
      <SettingsList className="space-y-8">
        <SettingsSection title={t("Theme")}>
          <SettingRowSelect
            name="appearance"
            title={t("Appearance")}
            description={t("Choose whether {{p0}} follows your system appearance or uses a fixed mode.", {
              p0: app.name
            })}
            value={values.appearance}
            onChange={(appearance) => callbacks.onChange({ appearance })}
            options={[
              { label: t("Automatic"), value: "system" },
              { label: t("Light"), value: "light" },
              { label: t("Dark"), value: "dark" }
            ]}
          />
          {(values.appearance === "system" || values.appearance === "light") && (
            <SettingRowSelect
              name="lightTheme"
              title={t("Light theme")}
              description={t("Theme used when {{p0}} is in light mode.", { p0: app.name })}
              value={themes.light.id}
              options={lightThemes}
              onChange={(themeLight) => callbacks.onChange({ themeLight })}
            />
          )}
          {(values.appearance === "system" || values.appearance === "dark") && (
            <SettingRowSelect
              name="darkTheme"
              title={t("Dark theme")}
              description={t("Theme used when {{p0}} is in dark mode.", { p0: app.name })}
              value={themes.dark.id}
              options={darkThemes}
              onChange={(themeDark) => callbacks.onChange({ themeDark })}
            />
          )}
        </SettingsSection>

        <SettingsSection title={t("Preview")}>
          <VStack
            space={3}
            className="bg-surface border-border-subtle mt-4 w-full overflow-x-auto rounded-sm border border-dashed p-3"
          >
            <HStack className="text" space={1.5}>
              <Icon icon={themes.resolvedAppearance === "dark" ? "moon" : "sun"} />
              <strong>{themes.active.label}</strong>
              <em>{t("(preview)")}</em>
            </HStack>
            <HStack space={1.5} className="w-full">
              {buttonColors.map((c, i) => (
                <IconButton
                  key={c}
                  color={c}
                  size="2xs"
                  iconSize="xs"
                  icon={icons[i % icons.length] ?? "info"}
                  iconClassName="text"
                  title={`${c}`}
                />
              ))}
              {buttonColors.map((c, i) => (
                <IconButton
                  key={c}
                  color={c}
                  variant="border"
                  size="2xs"
                  iconSize="xs"
                  icon={icons[i % icons.length] ?? "info"}
                  iconClassName="text"
                  title={`${c}`}
                />
              ))}
            </HStack>
            <Suspense>
              <Editor
                defaultValue={[
                  "let foo = { // Demo code editor",
                  '  foo: ("bar" || "baz" ?? \'qux\'),',
                  "  baz: [1, 10.2, null, false, true],",
                  "};"
                ].join("\n")}
                heightMode="auto"
                language="javascript"
                stateKey={null}
              />
            </Suspense>
          </VStack>
        </SettingsSection>
      </SettingsList>
    </SettingsPage>
  )
}
