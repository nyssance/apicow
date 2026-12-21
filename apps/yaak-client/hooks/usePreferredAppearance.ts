import type { Appearance } from "@yaakapp-internal/theme"
import { getCSSAppearance, getSystemAppearance, subscribeToPreferredAppearance } from "@yaakapp-internal/theme"
import { useEffect, useState } from "react"

export function usePreferredAppearance() {
  const [preferredAppearance, setPreferredAppearance] = useState<Appearance>(
    getSystemAppearance() ?? getCSSAppearance()
  )
  useEffect(() => subscribeToPreferredAppearance(setPreferredAppearance), [])
  return preferredAppearance
}
