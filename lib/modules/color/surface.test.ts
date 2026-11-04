import { describe, expect, it } from "vitest"

import { hexToOklch } from "@/lib/modules/color/convert"
import { generateNeutralScale } from "@/lib/modules/color/scale"
import {
  deriveDarkBackground,
  generateSurfaces,
} from "@/lib/modules/color/surface"

const l = (hex: string) => hexToOklch(hex).l
const hue = (hex: string) => hexToOklch(hex).h
const gray = generateNeutralScale(0, 0)

describe("generateSurfaces", () => {
  it("reproduces shadcn's light surfaces from a white page", () => {
    const s = generateSurfaces("#ffffff")
    // A white page keeps white cards; muted and sidebar land on the grays
    // shadcn uses (neutral-100 and neutral-50).
    expect(s.card).toBe("#ffffff")
    expect(l(s.muted)).toBeCloseTo(l(gray[100]), 2)
    expect(l(s.sidebar)).toBeCloseTo(l(gray[50]), 2)
  })

  it("reproduces shadcn's dark surfaces from a neutral-950 page", () => {
    const s = generateSurfaces(gray[950])
    expect(l(s.card)).toBeCloseTo(l(gray[900]), 2)
    expect(l(s.muted)).toBeCloseTo(l(gray[800]), 2)
    expect(s.sidebar).toBe(s.card)
  })

  it("lifts the card above a tinted light page and keeps its hue", () => {
    const s = generateSurfaces("#fdf6e3")
    expect(l(s.card)).toBeGreaterThan(l(s.background))
    expect(l(s.muted)).toBeLessThan(l(s.background))
    // Rounding to 8-bit hex nudges the hue a degree or two at low chroma.
    expect(hue(s.card)).toBeCloseTo(hue(s.background), -1)
  })

  it("keeps surfaces visible on a pure black page", () => {
    const s = generateSurfaces("#000000")
    expect(l(s.card)).toBeGreaterThanOrEqual(0.12)
    expect(l(s.muted)).toBeGreaterThan(l(s.card))
  })

  it("switches direction at mid lightness and is deterministic", () => {
    const dark = generateSurfaces("#1e293b")
    expect(l(dark.card)).toBeGreaterThan(l(dark.background))
    expect(generateSurfaces("#fdf6e3")).toEqual(generateSurfaces("#fdf6e3"))
  })
})

describe("deriveDarkBackground", () => {
  it("keeps the hue of the light page but goes deep and nearly gray", () => {
    const dark = deriveDarkBackground("#fdf6e3")
    expect(hue(dark)).toBeCloseTo(hue("#fdf6e3"), -1)
    expect(l(dark)).toBeLessThan(0.2)
    expect(hexToOklch(dark).c).toBeLessThanOrEqual(0.02)
  })
})
