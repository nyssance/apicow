import { beforeEach } from "vite-plus/test"

// Browser-facing unit tests use a deterministic locale on every host runtime. Only the locale is
// pinned: the rest of `navigator` stays what the test environment (happy-dom, or the runtime) provides.
function installBrowserLocale() {
  Object.defineProperty(navigator, "language", { value: "en-US", configurable: true })
  Object.defineProperty(navigator, "languages", { value: ["en-US"], configurable: true })
}

installBrowserLocale()
beforeEach(installBrowserLocale)
