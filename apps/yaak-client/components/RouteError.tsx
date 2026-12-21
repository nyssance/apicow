import { t } from "@yaakapp-internal/lib/i18n"
import { Button, FormattedError, Heading, VStack } from "@yaakapp-internal/ui"

import { DetailsBanner } from "./core/DetailsBanner"

export default function RouteError({ error }: { error: unknown }) {
  console.log("Error", error)
  const stringified = JSON.stringify(error)
  // oxlint-disable-next-line no-explicit-any -- none
  const message = (error as any).message ?? stringified
  const stack = typeof error === "object" && error != null && "stack" in error ? String(error.stack) : null
  return (
    <div className="flex h-full items-center justify-center">
      <VStack space={5} className="h-auto! w-200">
        <Heading>{t("Route Error \ud83d\udd25")}</Heading>
        <FormattedError>
          {message}
          {stack && (
            <DetailsBanner
              color="secondary"
              className="mt-3 max-h-[40vh] text-xs select-auto"
              summary={t("Stack Trace")}
            >
              <div className="mt-2 text-xs">{stack}</div>
            </DetailsBanner>
          )}
        </FormattedError>
        <VStack space={2}>
          <Button
            color="primary"
            onClick={async () => {
              window.location.assign("/")
            }}
          >
            {t("Go Home")}
          </Button>
          <Button color="info" onClick={() => window.location.reload()}>
            {t("Refresh")}
          </Button>
        </VStack>
      </VStack>
    </div>
  )
}
