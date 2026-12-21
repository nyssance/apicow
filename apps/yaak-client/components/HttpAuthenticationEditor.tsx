import { t } from "@yaakapp-internal/lib/i18n"
import type { Folder, GrpcRequest, HttpRequest, WebsocketRequest, Workspace } from "@yaakapp-internal/models"
import { patchModel } from "@yaakapp-internal/models"
import { HStack, Icon, InlineCode, SegmentedControl } from "@yaakapp-internal/ui"
import { useCallback } from "react"

import { openFolderSettings } from "../commands/openFolderSettings"
import { openWorkspaceSettings } from "../commands/openWorkspaceSettings"
import { useAuthDropdownOptions } from "../hooks/useAuthTab"
import { useHttpAuthenticationConfig } from "../hooks/useHttpAuthenticationConfig"
import { useInheritedAuthentication } from "../hooks/useInheritedAuthentication"
import { useRenderTemplate } from "../hooks/useRenderTemplate"
import { useRequestUpdateKey } from "../hooks/useRequestUpdateKey"
import { resolvedModelName } from "../lib/resolvedModelName"
import { Button } from "./core/Button"
import { Dropdown, type DropdownItem } from "./core/Dropdown"
import { IconButton } from "./core/IconButton"
import { Input, type InputProps } from "./core/Input"
import { RadioDropdown } from "./core/RadioDropdown"
import { DynamicForm } from "./DynamicForm"
import { EmptyStateText } from "./EmptyStateText"

interface Props {
  model: HttpRequest | GrpcRequest | WebsocketRequest | Folder | Workspace
}

export function HttpAuthenticationEditor({ model }: Props) {
  const inheritedAuth = useInheritedAuthentication(model)
  // Load, Back and edits from elsewhere replace the credentials under open inputs
  const forceUpdateKey = useRequestUpdateKey(model.id)
  const authConfig = useHttpAuthenticationConfig(model.authenticationType, model.authentication, model)

  const handleChange = useCallback(
    async (authentication: Record<string, unknown>) => await patchModel(model, { authentication }),
    [model]
  )

  if (model.authenticationType === "none") {
    return <EmptyStateText>{t("No authentication")}</EmptyStateText>
  }

  if (model.authenticationType != null && authConfig.data == null) {
    return (
      <EmptyStateText>
        <p>
          {t("Auth plugin not found for")} <InlineCode>{model.authenticationType}</InlineCode>
        </p>
      </EmptyStateText>
    )
  }

  if (inheritedAuth == null) {
    if (model.model === "workspace" || model.model === "folder") {
      return (
        <EmptyStateText className="flex-col gap-3">
          <div className="flex flex-col items-center gap-3 text-center not-italic">
            <p className="text-text-subtle max-w-md text-sm">
              {t("Choose an auth method to apply it to all requests in")}{" "}
              <strong className="text-text-subtle font-semibold">{resolvedModelName(model)}</strong>.
            </p>
            <AuthenticationTypeDropdown model={model} />
          </div>
        </EmptyStateText>
      )
    }
    return <EmptyStateText>{t("No authentication")}</EmptyStateText>
  }

  if (inheritedAuth.authenticationType === "none") {
    return <EmptyStateText>{t("No authentication")}</EmptyStateText>
  }

  const wasAuthInherited = inheritedAuth?.id !== model.id
  if (wasAuthInherited) {
    const name = resolvedModelName(inheritedAuth)
    const cta = inheritedAuth.model === "workspace" ? "Workspace" : name
    return (
      <EmptyStateText>
        <p>
          {t("Inherited from")}{" "}
          <button
            type="submit"
            className="hover:text-text underline"
            onClick={() => {
              if (inheritedAuth.model === "folder") openFolderSettings(inheritedAuth.id, "auth")
              else openWorkspaceSettings("auth")
            }}
          >
            {cta}
          </button>
        </p>
      </EmptyStateText>
    )
  }

  return (
    <div className="grid h-full grid-rows-[auto_minmax(0,1fr)] gap-y-3">
      <div>
        <HStack space={2} alignItems="start">
          <SegmentedControl
            label={t("Enabled")}
            hideLabel
            name="enabled"
            value={
              model.authentication.disabled === false || model.authentication.disabled == null
                ? "__TRUE__"
                : model.authentication.disabled === true
                  ? "__FALSE__"
                  : "__DYNAMIC__"
            }
            options={[
              { label: t("Enabled"), value: "__TRUE__" },
              { label: t("Disabled"), value: "__FALSE__" },
              { label: t("Enabled when..."), value: "__DYNAMIC__" }
            ]}
            onChange={async (enabled) => {
              let disabled: boolean | string
              if (enabled === "__TRUE__") {
                disabled = false
              } else if (enabled === "__FALSE__") {
                disabled = true
              } else {
                disabled = ""
              }
              await handleChange({ ...model.authentication, disabled })
            }}
          />
          {authConfig.data?.actions && authConfig.data.actions.length > 0 && (
            <Dropdown
              items={authConfig.data.actions.map((a): DropdownItem => ({
                label: a.label,
                leftSlot: a.icon ? <Icon icon={a.icon} /> : null,
                onSelect: () => a.call(model)
              }))}
            >
              <IconButton title={t("Authentication Actions")} icon="settings" size="xs" className="text-secondary!" />
            </Dropdown>
          )}
        </HStack>
        {typeof model.authentication.disabled === "string" && (
          <div className="mt-3">
            <AuthenticationDisabledInput
              className="w-full"
              stateKey={`auth.${model.id}.dynamic`}
              forceUpdateKey={forceUpdateKey}
              value={model.authentication.disabled}
              onChange={(v) => handleChange({ ...model.authentication, disabled: v })}
            />
          </div>
        )}
      </div>
      <DynamicForm
        disabled={model.authentication.disabled === true}
        autocompleteVariables
        autocompleteFunctions
        stateKey={`auth.${model.id}.${model.authenticationType}`}
        forceUpdateKey={forceUpdateKey}
        inputs={authConfig.data?.args ?? []}
        data={model.authentication}
        onChange={handleChange}
      />
    </div>
  )
}

function AuthenticationTypeDropdown({ model }: Props) {
  const options = useAuthDropdownOptions(model)

  if (options == null) return null

  return (
    <RadioDropdown
      items={options.items}
      itemsAfter={options.itemsAfter}
      itemsBefore={options.itemsBefore}
      value={options.value}
      onChange={options.onChange}
    >
      <Button
        color="secondary"
        variant="border"
        size="sm"
        rightSlot={<Icon icon="chevron_down" size="sm" className="text-text-subtle" />}
      >
        {t("Select Auth")}
      </Button>
    </RadioDropdown>
  )
}

function AuthenticationDisabledInput({
  value,
  onChange,
  stateKey,
  forceUpdateKey,
  className
}: {
  value: string
  onChange: InputProps["onChange"]
  stateKey: string
  forceUpdateKey: string
  className?: string
}) {
  const rendered = useRenderTemplate({
    template: value,
    enabled: true,
    purpose: "preview",
    refreshKey: value
  })

  return (
    <Input
      size="sm"
      className={className}
      label={t("Dynamic Disabled")}
      hideLabel
      defaultValue={value}
      placeholder={t("Enabled when this renders a non-empty value")}
      rightSlot={
        <div className="flex items-center px-1">
          <div className="bg-surface-highlight text-text-subtle rounded-full px-1.5 py-0.5 text-xs whitespace-nowrap">
            {rendered.isPending ? t("loading") : rendered.data ? t("enabled") : t("disabled")}
          </div>
        </div>
      }
      autocompleteFunctions
      autocompleteVariables
      onChange={onChange}
      stateKey={stateKey}
      forceUpdateKey={forceUpdateKey}
    />
  )
}
