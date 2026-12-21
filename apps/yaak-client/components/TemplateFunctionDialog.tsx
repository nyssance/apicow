import type { EditorView } from "@codemirror/view"
import { t } from "@yaakapp-internal/lib/i18n"
import type { Folder, GrpcRequest, HttpRequest, WebsocketRequest, Workspace } from "@yaakapp-internal/models"
import type { TemplateFunction } from "@yaakapp-internal/plugins"
import type { FnArg, Tokens } from "@yaakapp-internal/templates"
import { parseTemplate } from "@yaakapp-internal/templates"
import { HStack, InlineCode, LoadingIcon, useDebouncedValue } from "@yaakapp-internal/ui"
import classNames from "classnames"
import { useEffect, useId, useMemo, useState } from "react"

import { activeWorkspaceAtom } from "../hooks/useActiveWorkspace"
import { useRenderTemplate } from "../hooks/useRenderTemplate"
import { useTemplateFunctionConfig } from "../hooks/useTemplateFunctionConfig"
import { templateTokensToString, useTemplateTokensToString } from "../hooks/useTemplateTokensToString"
import { useToggle } from "../hooks/useToggle"
import { showDialog } from "../lib/dialog"
import { convertTemplateToInsecure } from "../lib/encryption"
import { jotaiStore } from "../lib/jotai"
import { setupOrConfigureEncryption } from "../lib/setupOrConfigureEncryption"
import { collectEditableArgumentValues, preserveUnchangedArgumentExpressions } from "../lib/templateFunctionArguments"
import { DialogFooter } from "./core/Dialog"
import { IconButton } from "./core/IconButton"
import { PlainInput } from "./core/PlainInput"
import { DYNAMIC_FORM_NULL_ARG, DynamicForm } from "./DynamicForm"

interface Props {
  templateFunction: TemplateFunction
  initialTokens: Tokens
  hide: () => void
  onChange: (insert: string) => void
  model: HttpRequest | GrpcRequest | WebsocketRequest | Folder | Workspace
}

export function TemplateFunctionDialog({ initialTokens, templateFunction, ...props }: Props) {
  const [initialArgValues, setInitialArgValues] = useState<Record<string, string | boolean> | null>(null)
  useEffect(() => {
    if (initialArgValues != null) {
      return
    }

    ;(async () => {
      const initial = await collectEditableArgumentValues(initialTokens, templateFunction, templateTokensToString)

      // HACK: Replace the secure() function's encrypted `value` arg with the decrypted version so
      //  we can display it in the editor input.
      if (templateFunction.name === "secure") {
        const template = await templateTokensToString(initialTokens)
        initial.value = await convertTemplateToInsecure(template)
      }

      setInitialArgValues(initial)
    })().catch(console.error)
  }, [
    initialArgValues,
    initialTokens,
    initialTokens.tokens,
    templateFunction,
    templateFunction.args,
    templateFunction.name
  ])

  if (initialArgValues == null) return null

  return (
    <InitializedTemplateFunctionDialog
      {...props}
      templateFunction={templateFunction}
      initialTokens={initialTokens}
      initialArgValues={initialArgValues}
    />
  )
}

function InitializedTemplateFunctionDialog({
  templateFunction: { name, previewType: ogPreviewType },
  initialArgValues,
  initialTokens,
  hide,
  onChange,
  model
}: Props & {
  initialArgValues: Record<string, string | boolean>
}) {
  const previewType = ogPreviewType == null ? "live" : ogPreviewType
  const [showSecretsInPreview, toggleShowSecretsInPreview] = useToggle(false)
  const [argValues, setArgValues] = useState<Record<string, string | boolean>>(initialArgValues)
  const formId = useId()

  const tokens: Tokens = useMemo(() => {
    const argTokens: FnArg[] = Object.keys(argValues).map((name) => ({
      name,
      value:
        argValues[name] === DYNAMIC_FORM_NULL_ARG
          ? { type: "null" }
          : typeof argValues[name] === "boolean"
            ? { type: "bool", value: argValues[name] === true }
            : { type: "str", text: String(argValues[name] ?? "") }
    }))

    return {
      tokens: [
        {
          type: "tag",
          val: {
            type: "fn",
            name,
            args: preserveUnchangedArgumentExpressions(argTokens, initialTokens, initialArgValues, argValues)
          }
        }
      ]
    }
  }, [argValues, initialArgValues, initialTokens, name])

  const tagText = useTemplateTokensToString(tokens)
  const templateFunction = useTemplateFunctionConfig(name, argValues, model)

  const handleDone = () => {
    if (tagText.data) {
      onChange(tagText.data)
    }
    hide()
  }

  const debouncedTagText = useDebouncedValue(tagText.data ?? "", 400)
  const [renderKey, setRenderKey] = useState<string | null>(null)
  const rendered = useRenderTemplate({
    template: debouncedTagText,
    enabled: previewType !== "none",
    purpose: previewType === "click" ? "send" : "preview",
    refreshKey: previewType === "live" ? renderKey + debouncedTagText : renderKey,
    ignoreError: false
  })

  const tooLarge = rendered.data ? rendered.data.length > 10000 : false
  // oxlint-disable-next-line react-hooks/exhaustive-deps -- Only update this on rendered data change to keep secrets hidden on input change
  const dataContainsSecrets = useMemo(() => {
    for (const [name, value] of Object.entries(argValues)) {
      const arg = templateFunction.data?.args.find((a) => "name" in a && a.name === name)
      const isTextPassword = arg?.type === "text" && arg.password
      if (isTextPassword && typeof value === "string" && value && rendered.data?.includes(value)) {
        return true
      }
    }
    return false
  }, [rendered.data])

  if (templateFunction.data == null || templateFunction.isPending) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <LoadingIcon size="xl" className="text-text-subtlest" />
      </div>
    )
  }

  return (
    <form
      id={formId}
      className="grid h-full grid-rows-[minmax(0,1fr)_auto]"
      onSubmit={(e) => {
        e.preventDefault()
        handleDone()
      }}
    >
      <div className="h-full overflow-y-auto">
        {name === "secure" ? (
          <PlainInput
            required
            label={t("Value")}
            name="value"
            type="password"
            placeholder="••••••••••••"
            defaultValue={String(argValues.value ?? "")}
            onChange={(value) => setArgValues({ ...argValues, value })}
          />
        ) : (
          <DynamicForm
            autocompleteVariables
            autocompleteFunctions
            inputs={templateFunction.data.args}
            data={argValues}
            onChange={setArgValues}
            stateKey={`template_function.${templateFunction.data.name}`}
          />
        )}
      </div>
      {previewType !== "none" ? (
        <div className="border-t-border grid w-full grid-cols-1 grid-rows-[auto_auto] border-t pt-3">
          <HStack space={0.5}>
            <HStack className="text-text-subtle text-sm" space={1.5}>
              {t("Rendered Preview")}
              {rendered.isLoading && <LoadingIcon size="xs" />}
            </HStack>
            <IconButton
              size="xs"
              iconSize="sm"
              icon={showSecretsInPreview ? "lock" : "lock_open"}
              title={showSecretsInPreview ? t("Show preview") : t("Hide preview")}
              onClick={toggleShowSecretsInPreview}
              className={classNames("text-text-subtlest ml-auto", !dataContainsSecrets && "invisible")}
            />
          </HStack>
          <div className="relative max-h-40 w-full">
            <InlineCode
              className={classNames(
                "hide-scrollbars border-text-subtlest! block max-h-40 cursor-text overflow-auto whitespace-pre-wrap select-text!",
                tooLarge && "text-danger italic"
              )}
            >
              {rendered.error || tagText.error ? (
                <em className="text-danger">{`${rendered.error || tagText.error}`.replace(/^Render Error: /, "")}</em>
              ) : dataContainsSecrets && !showSecretsInPreview ? (
                <span className="text-text-subtle italic">{t("------ sensitive values hidden ------")}</span>
              ) : tooLarge ? (
                "too large to preview"
              ) : (
                rendered.data || <>&nbsp;</>
              )}
            </InlineCode>
            <div className="absolute top-0 right-0.5 bottom-0 flex items-center">
              <IconButton
                size="xs"
                icon="refresh"
                className="text-text-subtle"
                title={t("Refresh preview")}
                spin={rendered.isPending}
                onClick={() => {
                  setRenderKey(new Date().toISOString())
                }}
              />
            </div>
          </div>
        </div>
      ) : (
        <span />
      )}
      <DialogFooter
        actions={[
          ...(templateFunction.data.name === "secure"
            ? [{ label: t("Reveal Encryption Key"), onClick: setupOrConfigureEncryption }]
            : []),
          { label: t("Save"), color: "primary", form: formId }
        ]}
      />
    </form>
  )
}

TemplateFunctionDialog.show = (fn: TemplateFunction, tagValue: string, startPos: number, view: EditorView) => {
  const initialTokens = parseTemplate(tagValue)
  showDialog({
    id: `template-function-${Math.random()}`, // Allow multiple at once
    size: "md",
    className: "h-240",
    title: <InlineCode>{fn.name}(…)</InlineCode>,
    description: fn.description ? t(fn.description) : undefined,
    render: ({ hide }) => {
      const model = jotaiStore.get(activeWorkspaceAtom)
      if (model == null) return null
      return (
        <TemplateFunctionDialog
          templateFunction={fn}
          model={model}
          hide={hide}
          initialTokens={initialTokens}
          onChange={(insert) => {
            view.dispatch({
              changes: [{ from: startPos, to: startPos + tagValue.length, insert }]
            })
          }}
        />
      )
    }
  })
}
