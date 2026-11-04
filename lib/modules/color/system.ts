import {
  contrast,
  hexToOklch,
  oklchToHex,
  parseColor,
} from "@/lib/modules/color/convert"
import { suggestColor } from "@/lib/modules/color/harmony"
import {
  generateNeutralScale,
  generateScale,
  STEPS,
  type Palette,
  type Shades,
  type Step,
} from "@/lib/modules/color/scale"
import {
  NEUTRAL_PRESETS,
  SEMANTIC_COLORS,
  type BackgroundSettings,
  type BrandSlot,
  type ColorSettings,
  type NeutralPreset,
  type SemanticColor,
} from "@/lib/modules/color/settings"
import {
  deriveDarkBackground,
  generateSurfaces,
  type SurfaceName,
} from "@/lib/modules/color/surface"

export const BRAND_PALETTES = [
  "primary",
  "secondary",
  "accent",
  "tertiary",
] as const
export type BrandPaletteName = (typeof BRAND_PALETTES)[number]
export type PaletteName = BrandPaletteName | "neutral" | SemanticColor

export interface RoleValue {
  hex: string
  alpha?: number
  /** Where the value comes from, e.g. "neutral.200"; absent for computed values. */
  ref?: string
}

export interface Role {
  light: RoleValue
  dark: RoleValue
}

export interface ColorSystem {
  /** Only palettes that have a color; empty optional slots are omitted. */
  palettes: Partial<Record<PaletteName, Palette>>
  /** shadcn/ui theme variables, in shadcn's order. */
  roles: Record<string, Role>
  /** Additional roles that shadcn doesn't define. */
  extraRoles: Record<string, Role>
}

const WHITE: RoleValue = { hex: "#ffffff", ref: "white" }
const BLACK: RoleValue = { hex: "#000000", ref: "black" }

// Each slot rotates the hue a different way so equal harmonies don't collide.
const SLOT_DIRECTION = { secondary: 1, accent: -1, tertiary: 2 } as const

export function resolveSlot(
  slot: BrandSlot,
  primary: string,
  name: keyof typeof SLOT_DIRECTION
): string | null {
  if (slot.auto)
    return suggestColor(primary, slot.harmony, SLOT_DIRECTION[name])
  return slot.hex ? parseColor(slot.hex) : null
}

export function neutralShades(
  presetName: NeutralPreset,
  primary: string
): Shades {
  const preset = NEUTRAL_PRESETS[presetName]
  if ("hue" in preset) return generateNeutralScale(preset.hue, preset.chroma)
  const p = hexToOklch(primary)
  return generateNeutralScale(p.h, Math.min(0.02, p.c * 0.25))
}

export function generateColorSystem(settings: ColorSettings): ColorSystem {
  const primary = parseColor(settings.primary) ?? "#000000"
  const palettes: ColorSystem["palettes"] = {
    primary: generateScale(primary, settings.anchor),
  }
  for (const name of ["secondary", "accent", "tertiary"] as const) {
    const hex = resolveSlot(settings[name], primary, name)
    if (hex) palettes[name] = generateScale(hex, settings.anchor)
  }
  const neutral = neutralShades(settings.neutral, primary)
  palettes.neutral = { shades: neutral, anchor: 500, input: neutral[500] }
  for (const name of SEMANTIC_COLORS) {
    const hex = parseColor(settings.semantic[name]) ?? "#000000"
    palettes[name] = generateScale(hex, settings.anchor)
  }

  const ref = (name: PaletteName, step: Step): RoleValue => ({
    hex: palettes[name]!.shades[step],
    ref: `${name}.${step}`,
  })
  const n = (step: Step) => ref("neutral", step)
  const surfaces = resolveSurfaces(settings.background, n)
  const lightBg = surfaces.background.light.hex
  const darkBg = surfaces.background.dark.hex

  /** First step from the anchor, moving toward `dir`, that reaches `min` contrast on `bg`. */
  const readable = (
    name: PaletteName,
    bg: string,
    min: number,
    dir: "darker" | "lighter"
  ): RoleValue => {
    const palette = palettes[name]!
    const steps = dir === "darker" ? STEPS : [...STEPS].reverse()
    const from = steps.indexOf(palette.anchor)
    for (const step of steps.slice(from)) {
      if (contrast(palette.shades[step], bg) >= min) return ref(name, step)
    }
    return ref(name, steps[steps.length - 1])
  }

  /**
   * Light or dark text, whichever reads better on `bg`. Mid-tone fills (the
   * brand input is kept exactly) can leave both tinted options just under
   * 4.5:1; then pure white or black buys the last bit of contrast.
   */
  const on = (bg: RoleValue): RoleValue => {
    const light = contrast(bg.hex, neutral[50])
    const dark = contrast(bg.hex, neutral[950])
    if (Math.max(light, dark) >= 4.5) return light >= dark ? n(50) : n(950)
    return contrast(bg.hex, "#ffffff") >= contrast(bg.hex, "#000000")
      ? WHITE
      : BLACK
  }

  /** A brand color used as a solid fill: the input itself, lightened in dark mode if needed. */
  const solid = (name: PaletteName): Role => {
    const palette = palettes[name]!
    const light = ref(name, palette.anchor)
    const dark =
      contrast(palette.input, darkBg) >= 3
        ? light
        : readable(name, darkBg, 3, "lighter")
    return { light, dark }
  }

  const withFg = (fill: Role) => ({
    fill,
    fg: { light: on(fill.light), dark: on(fill.dark) },
  })

  /** shadcn's secondary/accent: a subtle fill, tinted by the brand palette when present. */
  const brandRole = (name: "secondary" | "accent") => {
    if (!palettes[name]) {
      return {
        fill: { light: n(100), dark: n(800) },
        fg: { light: n(900), dark: n(50) },
      }
    }
    if (settings.brandRoleStyle === "solid") return withFg(solid(name))
    return {
      fill: { light: ref(name, 100), dark: ref(name, 900) },
      fg: { light: ref(name, 900), dark: ref(name, 100) },
    }
  }

  const primaryRole = withFg(solid("primary"))
  // Focus ring is a non-text indicator: 3:1 against the page (WCAG 1.4.11).
  // A primary that already gets there is used as-is.
  const ring: Role = {
    light: readable("primary", lightBg, 3, "darker"),
    dark: readable("primary", darkBg, 3, "lighter"),
  }
  const secondary = brandRole("secondary")
  const accent = brandRole("accent")
  const semantic = Object.fromEntries(
    SEMANTIC_COLORS.map((name) => [name, withFg(solid(name))])
  ) as Record<SemanticColor, ReturnType<typeof withFg>>
  // Destructive is also error text (text-destructive), so it needs 4.5:1 on
  // the page; in dark mode that's a lighter red, as in shadcn's own theme.
  semantic.destructive = withFg({
    light: readable("destructive", lightBg, 4.5, "darker"),
    dark: readable("destructive", darkBg, 4.5, "lighter"),
  })
  const border: Role = { light: n(200), dark: { hex: "#ffffff", alpha: 0.1 } }
  const input: Role = { light: n(200), dark: { hex: "#ffffff", alpha: 0.15 } }
  const background = surfaces.background
  const foreground: Role = {
    light: on(background.light),
    dark: on(background.dark),
  }
  const card = surfaces.card

  const roles: Record<string, Role> = {
    background,
    foreground,
    card,
    "card-foreground": foreground,
    popover: card,
    "popover-foreground": foreground,
    primary: primaryRole.fill,
    "primary-foreground": primaryRole.fg,
    secondary: secondary.fill,
    "secondary-foreground": secondary.fg,
    muted: surfaces.muted,
    // Must read on the muted fill, the one of its backgrounds with the least
    // contrast against text.
    "muted-foreground": {
      light: readable("neutral", surfaces.muted.light.hex, 4.5, "darker"),
      dark:
        contrast(neutral[400], surfaces.muted.dark.hex) >= 4.5
          ? n(400)
          : readable("neutral", surfaces.muted.dark.hex, 4.5, "lighter"),
    },
    accent: accent.fill,
    "accent-foreground": accent.fg,
    destructive: semantic.destructive.fill,
    border,
    input,
    ring,
    ...chartRoles(palettes),
    sidebar: surfaces.sidebar,
    "sidebar-foreground": foreground,
    "sidebar-primary": primaryRole.fill,
    "sidebar-primary-foreground": primaryRole.fg,
    "sidebar-accent": accent.fill,
    "sidebar-accent-foreground": accent.fg,
    "sidebar-border": border,
    "sidebar-ring": ring,
  }

  const tertiary = palettes.tertiary
    ? withFg(solid("tertiary"))
    : { fill: roles.muted, fg: { light: n(900), dark: n(50) } }
  const link: Role = {
    light: readable("primary", lightBg, 4.5, "darker"),
    dark: readable("primary", darkBg, 4.5, "lighter"),
  }
  const nextStep = (v: RoleValue, by: 1 | -1) => {
    const step = Number(v.ref!.split(".")[1]) as Step
    const i = Math.min(Math.max(STEPS.indexOf(step) + by, 0), STEPS.length - 1)
    return ref("primary", STEPS[i])
  }

  const extraRoles: Record<string, Role> = {
    tertiary: tertiary.fill,
    "tertiary-foreground": tertiary.fg,
    "destructive-foreground": semantic.destructive.fg,
    success: semantic.success.fill,
    "success-foreground": semantic.success.fg,
    warning: semantic.warning.fill,
    "warning-foreground": semantic.warning.fg,
    info: semantic.info.fill,
    "info-foreground": semantic.info.fg,
    "subtle-foreground": { light: n(400), dark: n(500) },
    "border-strong": { light: n(300), dark: n(700) },
    inverse: { light: n(900), dark: n(50) },
    "inverse-foreground": { light: n(50), dark: n(900) },
    overlay: {
      light: { ...n(950), alpha: 0.5 },
      dark: { ...n(950), alpha: 0.7 },
    },
    selection: { light: ref("primary", 200), dark: ref("primary", 800) },
    "selection-foreground": foreground,
    link,
    "link-visited": {
      light: nextStep(link.light, 1),
      dark: nextStep(link.dark, -1),
    },
    skeleton: { light: n(200), dark: n(800) },
  }

  return { palettes, roles, extraRoles }
}

/**
 * The page and the surfaces on it, in both modes. The presets stay on the
 * neutral palette so the export reads as `--neutral-100` and keeps the
 * neutral tint; a custom page is derived from the picked colors instead.
 */
function resolveSurfaces(
  background: BackgroundSettings,
  n: (step: Step) => RoleValue
): Record<SurfaceName, Role> {
  if (background.style === "custom") {
    const light = parseColor(background.light ?? "") ?? "#ffffff"
    const dark =
      parseColor(background.dark ?? "") ?? deriveDarkBackground(light)
    const l = generateSurfaces(light)
    const d = generateSurfaces(dark)
    const role = (name: SurfaceName): Role => ({
      light: { hex: l[name] },
      dark: { hex: d[name] },
    })
    return {
      background: role("background"),
      card: role("card"),
      muted: role("muted"),
      sidebar: role("sidebar"),
    }
  }
  const tinted = background.style === "tinted"
  return {
    background: { light: tinted ? n(50) : WHITE, dark: n(950) },
    card: { light: WHITE, dark: n(900) },
    muted: { light: n(100), dark: n(800) },
    sidebar: { light: tinted ? n(100) : n(50), dark: n(900) },
  }
}

/**
 * chart-1…chart-5: the brand palettes first, then hues spread from primary
 * by the golden angle so any number of series stay distinct. Lightness stays
 * in the band where categorical colors read well (≈0.48–0.67 on dark).
 */
function chartRoles(palettes: ColorSystem["palettes"]): Record<string, Role> {
  const series: Role[] = BRAND_PALETTES.filter((p) => palettes[p]).map((p) => ({
    light: { hex: palettes[p]!.shades[500], ref: `${p}.500` },
    dark: { hex: palettes[p]!.shades[500], ref: `${p}.500` },
  }))
  const base = hexToOklch(palettes.primary!.input)
  const c = Math.min(0.18, Math.max(0.12, base.c))
  for (let k = 1; series.length < 5; k++) {
    const h = (base.h + 137.5 * k) % 360
    series.push({
      light: { hex: oklchToHex({ mode: "oklch", l: 0.62, c, h }) },
      dark: { hex: oklchToHex({ mode: "oklch", l: 0.65, c, h }) },
    })
  }
  return Object.fromEntries(
    series.slice(0, 5).map((r, i) => [`chart-${i + 1}`, r])
  )
}
