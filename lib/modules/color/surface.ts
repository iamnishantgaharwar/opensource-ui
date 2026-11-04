import { hexToOklch, oklchToHex } from "@/lib/modules/color/convert"

/** How the page background and the surfaces above it are chosen. */
export const BACKGROUND_STYLES = {
  default: { label: "Default", hint: "White page, white cards" },
  tinted: { label: "Tinted", hint: "Soft gray page, white cards" },
  custom: { label: "Custom", hint: "Your own page color" },
} as const

export type BackgroundStyle = keyof typeof BACKGROUND_STYLES

/** A page color and the surfaces that sit on it, for one mode. */
export interface Surfaces {
  background: string
  card: string
  muted: string
  sidebar: string
}

export type SurfaceName = keyof Surfaces

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

/** Same hue, lightness moved by `dl` but never below `floor`, chroma scaled. */
function shift(hex: string, dl: number, chromaScale = 1, floor = 0): string {
  const { l, c, h } = hexToOklch(hex)
  return oklchToHex({
    mode: "oklch",
    l: Math.max(floor, clamp01(l + dl)),
    c: c * chromaScale,
    h,
  })
}

/**
 * Surfaces derived from a page color, keeping the distances shadcn uses
 * between its own: on a white page `muted` sits 0.03 of OKLCH lightness below
 * it and the sidebar half that, which is exactly neutral-100 and neutral-50.
 * Any other page keeps those relationships, so a tinted page stays tinted all
 * the way up. A dark page gets lighter surfaces instead (light comes from
 * above), with a floor so cards still show on a pure black page.
 */
export function generateSurfaces(background: string): Surfaces {
  const { l } = hexToOklch(background)
  if (l < 0.5) {
    // +0.06 / +0.125 from neutral-950 lands on neutral-900 and neutral-800.
    return {
      background,
      card: shift(background, 0.06, 1, 0.12),
      muted: shift(background, 0.125, 1, 0.19),
      sidebar: shift(background, 0.06, 1, 0.12),
    }
  }
  return {
    background,
    // A page that's already white can't be lifted; shadcn separates the card
    // with its border instead. Otherwise the card goes most of the way to
    // white, with the tint faded, so it reads as the raised surface.
    card: l > 0.99 ? background : shift(background, (1 - l) * 0.75, 0.5),
    muted: shift(background, -0.03, 1.2),
    sidebar: shift(background, -0.015, 1.1),
  }
}

/** The dark page for a custom light one: the same hue, deep and nearly gray. */
export function deriveDarkBackground(light: string): string {
  const { c, h } = hexToOklch(light)
  return oklchToHex({ mode: "oklch", l: 0.155, c: Math.min(0.02, c * 0.5), h })
}
