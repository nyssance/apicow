import { defineConfig } from "vite-plus"

export default defineConfig({
  staged: {
    "*.{js,jsx,ts,tsx,mjs,cjs,mts,cts}": "vp lint --fix",
    "*": "bun fmt"
  },
  lint: {
    ignorePatterns: [
      "npm/**",
      "vendor/**",
      "crates/yaak-query/pkg/**",
      "crates/yaak-templates/pkg/**",
      "crates/yaak-wasm/pkg/**",
      "**/bindings/gen_*.ts"
    ],
    options: {
      typeAware: true
    },
    rules: {
      "typescript/no-explicit-any": "error"
    }
  },
  test: {
    pool: "threads",
    setupFiles: [import.meta.dirname + "/scripts/test-setup.ts"],
    // Nested git worktrees live under .claude, and their tests are not this checkout's
    exclude: ["**/node_modules/**", "**/flatpak/**", "**/.claude/**"]
  }
})
