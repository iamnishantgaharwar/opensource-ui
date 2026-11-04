"use client"

import { Tick02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useId } from "react"

import { ColorInput } from "@/components/color/color-input"
import { Label } from "@/components/ui/label"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  BACKGROUND_STYLES,
  deriveDarkBackground,
  generateSurfaces,
  neutralShades,
  parseColor,
  type BackgroundSettings,
  type BackgroundStyle,
  type ColorSettings,
  type Surfaces,
} from "@/lib/modules/color"

const STYLES = Object.keys(BACKGROUND_STYLES) as BackgroundStyle[]

/** The page colors a style produces, for the tile previews below. */
function preview(
  background: BackgroundSettings,
  neutral: ColorSettings["neutral"],
  primary: string
): { light: Surfaces; dark: Surfaces } {
  if (background.style === "custom") {
    const light = resolveLight(background)
    return {
      light: generateSurfaces(light),
      dark: generateSurfaces(resolveDark(background, light)),
    }
  }
  const shades = neutralShades(neutral, primary)
  return {
    light: {
      background: background.style === "tinted" ? shades[50] : "#ffffff",
      card: "#ffffff",
      muted: shades[100],
      sidebar: background.style === "tinted" ? shades[100] : shades[50],
    },
    dark: {
      background: shades[950],
      card: shades[900],
      muted: shades[800],
      sidebar: shades[900],
    },
  }
}

const resolveLight = (b: BackgroundSettings) =>
  parseColor(b.light ?? "") ?? "#ffffff"

const resolveDark = (b: BackgroundSettings, light: string) =>
  parseColor(b.dark ?? "") ?? deriveDarkBackground(light)

/**
 * Page background: a preset that follows the neutral palette, or a custom
 * light and dark page color. Each tile shows the page with a card on it, in
 * light and dark mode.
 */
export function BackgroundPicker({
  value,
  neutral,
  primary,
  onChange,
  ...props
}: {
  value: BackgroundSettings
  neutral: ColorSettings["neutral"]
  primary: string
  onChange: (background: BackgroundSettings) => void
  "aria-labelledby"?: string
}) {
  const id = useId()
  const light = resolveLight(value)
  const dark = resolveDark(value, light)

  return (
    <div className="flex flex-col gap-3">
      <ToggleGroup
        variant="outline"
        spacing={2}
        value={[value.style]}
        onValueChange={(next) => {
          const style = next[0] as BackgroundStyle | undefined
          if (!style) return
          // Switching to custom starts from the colors already on screen, so
          // the preview doesn't jump.
          onChange(
            style === "custom"
              ? { style, light: value.light ?? light, dark: value.dark }
              : { ...value, style }
          )
        }}
        className="grid w-full grid-cols-3"
        {...props}
      >
        {STYLES.map((style) => {
          const surfaces = preview({ ...value, style }, neutral, primary)
          return (
            <ToggleGroupItem
              key={style}
              value={style}
              className="group/bg h-auto flex-col items-stretch gap-2 p-2 font-normal shadow-xs aria-pressed:border-primary aria-pressed:font-medium aria-pressed:ring-1 aria-pressed:ring-primary aria-pressed:ring-inset"
            >
              <span
                aria-hidden
                className="grid h-7 grid-cols-2 overflow-hidden rounded-sm ring-1 ring-foreground/10 ring-inset"
              >
                {[surfaces.light, surfaces.dark].map((s, i) => (
                  <span
                    key={i}
                    className="grid place-items-center"
                    style={{ background: s.background }}
                  >
                    {/* The card on the page: what the surfaces look like. */}
                    <span
                      className="h-3 w-2/3 rounded-[2px] ring-1 ring-black/5"
                      style={{ background: s.card }}
                    />
                  </span>
                ))}
              </span>
              <span className="flex items-center justify-between gap-1 text-[13px]">
                {BACKGROUND_STYLES[style].label}
                <HugeiconsIcon
                  icon={Tick02Icon}
                  aria-hidden
                  className="invisible size-3.5 shrink-0 group-aria-pressed/bg:visible"
                />
              </span>
            </ToggleGroupItem>
          )
        })}
      </ToggleGroup>

      {value.style === "custom" ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${id}-light`}>Light page</Label>
            <ColorInput
              id={`${id}-light`}
              label="Light page"
              value={light}
              onChange={(hex) => onChange({ ...value, light: hex })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <Label htmlFor={`${id}-dark`}>Dark page</Label>
              {value.dark && (
                <button
                  type="button"
                  className="rounded-md text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                  onClick={() => onChange({ ...value, dark: null })}
                >
                  Match light page
                </button>
              )}
            </div>
            <ColorInput
              id={`${id}-dark`}
              label="Dark page"
              value={dark}
              onChange={(hex) => onChange({ ...value, dark: hex })}
            />
            {!value.dark && (
              <p className="text-xs text-muted-foreground">
                Derived from the light page. Pick a color to set it yourself.
              </p>
            )}
          </div>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          {BACKGROUND_STYLES[value.style].hint}. Cards, popovers and the sidebar
          follow.
        </p>
      )}
    </div>
  )
}
