import { t } from "@yaakapp-internal/lib/i18n"
import type { ReactNode } from "react"
import { useMemo } from "react"

import { languageFromContentType } from "../../lib/contentType"
import {
  boundaryFromContentType,
  headerValue,
  type HttpMessage,
  isProbablyBinary,
  type MultipartParseResult,
  type MultipartPart,
  parseHttpMessage,
  parseMultipart
} from "../../lib/multipart"
import { Banner } from "../Banner"
import { HeadersTable } from "../HeadersTable"
import { Icon } from "../Icon"
import { TabContent, type TabContentProps, Tabs } from "../tabs/Tabs"
import { HttpStatusTagRaw } from "../tags/HttpStatusTag"
import { AudioViewer } from "./AudioViewer"
import { CsvViewer } from "./CsvViewer"
import { HexdumpViewer } from "./HexdumpViewer"
import { ImageViewer } from "./ImageViewer"
import { SvgViewer } from "./SvgViewer"
import { TextViewer, type TextViewerProps } from "./TextViewer"
import { VideoViewer } from "./VideoViewer"
import { WebPageViewer } from "./WebPageViewer"

export interface MultipartViewerProps {
  data: Uint8Array
  /** The boundary, bare or as cut from a `Content-Type` header (quotes and later parameters are dropped) */
  boundary: string
  idPrefix?: string
  /** Renders a PDF part, which shows as text without it */
  renderPdf?: (data: Uint8Array) => ReactNode
  /** Passed to the viewer of each text part */
  textViewerProps?: Pick<TextViewerProps, "extensions" | "formatText" | "renderEditor">
  ErrorBoundary?: TabContentProps["ErrorBoundary"]
}

/** How many multipart levels show as tabs; a part nested deeper shows raw, with a note */
export const MAX_MULTIPART_DEPTH = 4

type ViewerOptions = Pick<MultipartViewerProps, "renderPdf" | "textViewerProps" | "ErrorBoundary"> & {
  /** The multipart levels shown so far, this one included */
  depth: number
}

export function MultipartViewer(props: MultipartViewerProps) {
  return <MultipartParts {...props} depth={1} />
}

function MultipartParts({
  data,
  boundary,
  idPrefix = "multipart",
  ...options
}: MultipartViewerProps & { depth: number }) {
  // Parsed once per bytes and boundary, however often this renders
  const parseResult = useMemo<{ result: MultipartParseResult; error: null } | { result: null; error: string }>(() => {
    try {
      return { result: parseMultipart(data, boundary), error: null }
    } catch (err) {
      return { result: null, error: err instanceof Error ? err.message : String(err) }
    }
  }, [data, boundary])

  if (parseResult.error != null) {
    return (
      <Banner color="danger" className="m-3">
        {t("Failed to parse multipart data:")} {parseResult.error}
      </Banner>
    )
  }

  const { parts, complete } = parseResult.result
  if (parts.length === 0) {
    return (
      <Banner color="info" className="m-3">
        {t("No multipart parts found")}
      </Banner>
    )
  }

  const tabs = (
    <Tabs
      addBorders
      label={t("Multipart")}
      layout="horizontal"
      tabListClassName="border-r border-r-border -ml-3"
      tabs={parts.map((part, i) => ({
        label: partLabel(part, i),
        value: tabValue(part, i),
        rightSlot:
          part.filename && part.mediaType?.startsWith("image/") ? (
            <div className="flex h-5 w-5 items-center justify-end overflow-auto">
              <ImageViewer
                data={toArrayBuffer(part.body)}
                mimeType={part.mediaType}
                className="ml-auto w-auto overflow-hidden rounded-sm"
              />
            </div>
          ) : part.filename ? (
            <Icon icon="file" />
          ) : null
      }))}
    >
      {parts.map((part, i) => (
        <TabContent
          // oxlint-disable-next-line react/no-array-index-key -- Nothing else to key on
          key={idPrefix + (part.name ?? "") + i}
          value={tabValue(part, i)}
          className="pt-0! pl-3"
          ErrorBoundary={options.ErrorBoundary}
        >
          <Part part={part} idPrefix={`${idPrefix}.${i}`} {...options} />
        </TabContent>
      ))}
    </Tabs>
  )

  if (complete) return tabs
  return (
    <div className="grid h-full grid-rows-[auto_minmax(0,1fr)]">
      <Banner color="warning" className="mr-3 mb-2 text-sm">
        The body ends without its closing boundary; showing the parts that arrived.
      </Banner>
      {tabs}
    </div>
  )
}

function Part({ part, idPrefix, ...options }: { part: MultipartPart; idPrefix: string } & ViewerOptions) {
  if (part.mediaType === "application/http") {
    const message = parseHttpMessage(part.body)
    if (message != null) {
      return <HttpMessagePart message={message} idPrefix={idPrefix} {...options} />
    }
  }
  return <PartBody body={part.body} contentType={part.contentType} idPrefix={idPrefix} {...options} />
}

/** An `application/http` part, as in Google and OData batches: an HTTP message of its own */
function HttpMessagePart({
  message,
  idPrefix,
  ...options
}: { message: HttpMessage; idPrefix: string } & ViewerOptions) {
  return (
    <div className="grid h-full grid-rows-[auto_auto_minmax(0,1fr)] gap-y-2">
      <div className="truncate pt-1 font-mono text-sm">
        {message.status != null ? (
          <HttpStatusTagRaw status={message.status} statusReason={message.statusReason} showReason />
        ) : (
          <span>
            <span className="text-info">{message.method}</span> {message.url}
          </span>
        )}
      </div>
      <HeadersTable title={t("Headers")} headers={message.headers} labelColor="primary" defaultOpen />
      <PartBody
        body={message.body}
        contentType={headerValue(message.headers, "content-type")}
        idPrefix={idPrefix}
        {...options}
      />
    </div>
  )
}

/** A body by its own content type: the viewer the response pane would pick for it */
function PartBody({
  body,
  contentType,
  idPrefix,
  ...options
}: {
  body: Uint8Array
  contentType: string | null
  idPrefix: string
} & ViewerOptions) {
  const mediaType = contentType?.split(";")[0]?.trim().toLowerCase() || null

  if (body.length === 0) {
    return <div className="text-text-subtlest pt-1 text-sm italic">{t("Empty")}</div>
  }

  const nestedBoundary = mediaType?.startsWith("multipart/") ? boundaryFromContentType(contentType) : null
  if (nestedBoundary != null) {
    if (options.depth < MAX_MULTIPART_DEPTH) {
      // The nested body is a view into the outer one's bytes, parsed only when shown
      return (
        <MultipartParts
          {...options}
          data={body}
          boundary={nestedBoundary}
          idPrefix={idPrefix}
          depth={options.depth + 1}
        />
      )
    }
    return (
      <div className="grid h-full grid-rows-[auto_minmax(0,1fr)]">
        <Banner color="info" className="mr-3 mb-2 text-sm">
          Multipart nested more than {MAX_MULTIPART_DEPTH} levels deep; shown raw.
        </Banner>
        <LeafBody body={body} contentType={null} mediaType={null} raw {...options} />
      </div>
    )
  }

  return <LeafBody body={body} contentType={contentType} mediaType={mediaType} {...options} />
}

/** A body that isn't multipart, decoded only here, where a viewer needs its text */
function LeafBody({
  body,
  contentType,
  mediaType,
  raw,
  renderPdf,
  textViewerProps
}: {
  body: Uint8Array
  contentType: string | null
  mediaType: string | null
  /** Text or a hexdump, whatever the content type says */
  raw?: boolean
} & ViewerOptions) {
  const { content, detectedLanguage, binary } = useMemo(() => {
    const binary = isBinaryPart(mediaType, body)
    const content = new TextDecoder().decode(body)
    const detectedLanguage = raw ? "text" : languageFromContentType(contentType, content)
    return { content, detectedLanguage, binary }
  }, [body, contentType, mediaType, raw])

  if (raw) {
    return binary ? (
      <HexdumpViewer data={body} renderEditor={textViewerProps?.renderEditor} />
    ) : (
      <TextViewer {...textViewerProps} text={content} language="text" stateKey={null} />
    )
  }

  if (mediaType?.match(/^image\/svg/i)) {
    return <SvgViewer text={content} className="pb-2" />
  }

  if (mediaType?.match(/^image/i)) {
    return <ImageViewer data={toArrayBuffer(body)} mimeType={mediaType} className="pb-2" />
  }

  if (mediaType?.match(/^audio/i)) {
    return <AudioViewer data={body} mimeType={mediaType} />
  }

  if (mediaType?.match(/^video/i)) {
    return <VideoViewer data={body} />
  }

  if (mediaType?.match(/csv|tab-separated/i)) {
    return <CsvViewer text={content} className="pb-2" />
  }

  if (mediaType?.match(/^text\/html/i) || (!binary && detectedLanguage === "html")) {
    return <WebPageViewer html={content} />
  }

  if (mediaType?.match(/pdf/i) && renderPdf != null) {
    return renderPdf(body)
  }

  if (binary) {
    return <HexdumpViewer data={body} renderEditor={textViewerProps?.renderEditor} />
  }

  return <TextViewer {...textViewerProps} text={content} language={detectedLanguage} stateKey={null} />
}

/** Text types are shown as text even with odd bytes; anything else is binary if its bytes say so */
function isBinaryPart(mediaType: string | null, body: Uint8Array): boolean {
  if (mediaType != null && /^text\/|json|xml|javascript|yaml|csv|x-www-form-urlencoded/.test(mediaType)) {
    return false
  }
  return isProbablyBinary(body)
}

function partLabel(part: MultipartPart, i: number): string {
  return part.name || part.filename || part.contentId || `Part ${i + 1}`
}

function tabValue(part: MultipartPart, i: number) {
  return `${part.name ?? ""}::${i}`
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.slice().buffer
}
