import { t } from "@yaakapp-internal/lib/i18n"
import { createWorkspaceModel, foldersAtom, patchModel } from "@yaakapp-internal/models"
import { CountBadge, HStack, Icon, InlineCode, VStack } from "@yaakapp-internal/ui"
import { useAtomValue } from "jotai"
import { Fragment, useMemo } from "react"

import { useAuthTab } from "../hooks/useAuthTab"
import { useEnvironmentsBreakdown } from "../hooks/useEnvironmentsBreakdown"
import { useHeadersTab } from "../hooks/useHeadersTab"
import { useInheritedHeaders } from "../hooks/useInheritedHeaders"
import { useInheritedQueryParameters } from "../hooks/useInheritedQueryParameters"
import { useModelAncestors } from "../hooks/useModelAncestors"
import { deleteModelWithConfirm } from "../lib/deleteModelWithConfirm"
import { hideDialog } from "../lib/dialog"
import { CopyIconButton } from "./CopyIconButton"
import { Button } from "./core/Button"
import { Input } from "./core/Input"
import type { TabItem } from "./core/Tabs/Tabs"
import { TabContent, Tabs } from "./core/Tabs/Tabs"
import { EmptyStateText } from "./EmptyStateText"
import { EnvironmentEditor } from "./EnvironmentEditor"
import { HeadersEditor } from "./HeadersEditor"
import { HttpAuthenticationEditor } from "./HttpAuthenticationEditor"
import { MarkdownEditor } from "./MarkdownEditor"
import { countOverriddenSettings, ModelSettingsEditor } from "./ModelSettingsEditor"
import { UrlParametersEditor } from "./UrlParameterEditor"

interface Props {
  folderId: string | null
  tab?: FolderSettingsTab
}

const TAB_AUTH = "auth"
const TAB_HEADERS = "headers"
const TAB_PARAMS = "params"
const TAB_SETTINGS = "settings"
const TAB_VARIABLES = "variables"
const TAB_GENERAL = "general"

export type FolderSettingsTab =
  | typeof TAB_AUTH
  | typeof TAB_HEADERS
  | typeof TAB_PARAMS
  | typeof TAB_GENERAL
  | typeof TAB_SETTINGS
  | typeof TAB_VARIABLES

export function FolderSettingsDialog({ folderId, tab }: Props) {
  const folders = useAtomValue(foldersAtom)
  const folder = folders.find((f) => f.id === folderId) ?? null
  const ancestors = useModelAncestors(folder)
  const breadcrumbs = useMemo(() => ancestors.toReversed(), [ancestors])
  const inherited = useInheritedQueryParameters(folder, ancestors)
  const authTab = useAuthTab(TAB_AUTH, folder)
  const headersTab = useHeadersTab(TAB_HEADERS, folder)
  const inheritedHeaders = useInheritedHeaders(folder)
  const environments = useEnvironmentsBreakdown()
  const folderEnvironment = environments.allEnvironments.find(
    (e) => e.parentModel === "folder" && e.parentId === folderId
  )
  const numVars = (folderEnvironment?.variables ?? []).filter((v) => v.name).length
  const numSettingsOverrides = folder == null ? 0 : countOverriddenSettings(folder)

  const tabs = useMemo<TabItem[]>(() => {
    if (folder == null) return []

    return [
      {
        value: TAB_GENERAL,
        label: t("General")
      },
      {
        value: TAB_SETTINGS,
        label: t("Settings"),
        rightSlot: <CountBadge count={numSettingsOverrides} />
      },
      {
        value: TAB_PARAMS,
        label: t("Params"),
        rightSlot: <CountBadge count={(folder.urlParameters ?? []).filter((p) => p.name).length + inherited.length} />
      },
      ...headersTab,
      ...authTab,
      {
        value: TAB_VARIABLES,
        label: t("Variables"),
        rightSlot: numVars > 0 ? <CountBadge count={numVars} /> : null
      }
    ]
  }, [authTab, folder, headersTab, inherited.length, numSettingsOverrides, numVars])

  if (folder == null) return null

  return (
    <div className="flex h-full flex-col">
      <div className="mt-4 mb-2 flex min-w-0 items-center gap-3 px-6 pr-10 text-xl">
        <Icon icon="folder_cog" size="lg" color="secondary" className="shrink-0" />
        <div className="text-text flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden font-semibold">
          {breadcrumbs.map((item, index) => (
            <Fragment key={item.id}>
              {index > 0 && <Icon icon="chevron_right" size="lg" className="shrink-0 opacity-50" />}
              <span className="text-text-subtle min-w-0 truncate" title={item.name}>
                {item.name}
              </span>
            </Fragment>
          ))}
          {breadcrumbs.length > 0 && <Icon icon="chevron_right" size="lg" className="shrink-0 opacity-50" />}
          <span className="whitespace-nowrap" title={folder.name}>
            {folder.name}
          </span>
        </div>
      </div>

      <Tabs
        defaultValue={tab ?? TAB_GENERAL}
        label={t("Folder Settings")}
        className="flex-1 pt-2 pr-1 pb-2 pl-3"
        layout="horizontal"
        addBorders
        tabs={tabs}
      >
        <TabContent value={TAB_AUTH} className="h-full overflow-y-auto px-4">
          <HttpAuthenticationEditor model={folder} />
        </TabContent>
        <TabContent value={TAB_GENERAL} className="h-full overflow-y-auto px-4">
          <div className="grid h-full grid-rows-[auto_minmax(0,1fr)_auto] gap-3 pb-3">
            <Input
              label={t("Folder Name")}
              defaultValue={folder.name}
              onChange={(name) => patchModel(folder, { name })}
              stateKey={`name.${folder.id}`}
            />
            <MarkdownEditor
              name="folder-description"
              placeholder={t("Folder description")}
              className="border-border border px-2"
              defaultValue={folder.description}
              stateKey={`description.${folder.id}`}
              onChange={(description) => patchModel(folder, { description })}
            />
            <HStack alignItems="center" justifyContent="between" className="w-full">
              <Button
                onClick={async () => {
                  const didDelete = await deleteModelWithConfirm(folder)
                  if (didDelete) {
                    hideDialog("folder-settings")
                  }
                }}
                color="danger"
                variant="border"
                size="xs"
              >
                {t("Delete Folder")}
              </Button>
              <InlineCode className="text-primary flex items-center gap-1 pl-2.5">
                {folder.id}
                <CopyIconButton
                  className="text-primary! opacity-70"
                  size="2xs"
                  iconSize="sm"
                  title={t("Copy folder ID")}
                  text={folder.id}
                />
              </InlineCode>
            </HStack>
          </div>
        </TabContent>
        <TabContent value={TAB_PARAMS} className="h-full overflow-y-auto px-4">
          <UrlParametersEditor
            model={folder}
            inherited={inherited}
            pairs={folder.urlParameters ?? []}
            forceUpdateKey={folder.id}
            stateKey={`params.${folder.id}`}
            onChange={(urlParameters) => patchModel(folder, { urlParameters })}
          />
        </TabContent>
        <TabContent value={TAB_HEADERS} className="h-full overflow-y-auto px-4">
          <HeadersEditor
            inheritedHeaders={inheritedHeaders}
            forceUpdateKey={folder.id}
            headers={folder.headers}
            onChange={(headers) => patchModel(folder, { headers })}
            stateKey={`headers.${folder.id}`}
          />
        </TabContent>
        <TabContent value={TAB_SETTINGS} className="h-full overflow-y-auto px-4">
          <ModelSettingsEditor model={folder} />
        </TabContent>
        <TabContent value={TAB_VARIABLES} className="h-full overflow-y-auto px-4">
          {folderEnvironment == null ? (
            <EmptyStateText>
              <VStack alignItems="center" space={1.5}>
                <p>
                  {t("Override")} {t("Variables")} {t("for requests within this folder.")}
                </p>
                <Button
                  variant="border"
                  size="sm"
                  onClick={async () => {
                    await createWorkspaceModel({
                      workspaceId: folder.workspaceId,
                      parentModel: "folder",
                      parentId: folder.id,
                      model: "environment",
                      name: "Folder Environment"
                    })
                  }}
                >
                  {t("Create Folder Environment")}
                </Button>
              </VStack>
            </EmptyStateText>
          ) : (
            <EnvironmentEditor hideName environment={folderEnvironment} />
          )}
        </TabContent>
      </Tabs>
    </div>
  )
}
