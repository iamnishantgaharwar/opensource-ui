import { DEFAULT_COLOR_SETTINGS } from "@/lib/modules/color"

/** Project links shown on the landing page. */
export const GITHUB_URL = "https://github.com/iamnishantgaharwar/opensource-ui"
export const ISSUES_URL = `${GITHUB_URL}/issues`
export const COFFEE_URL = "https://buymeacoffee.com/nishantgaharwar"

/** The csskit launch on Product Hunt and its featured badge. */
export const PRODUCT_HUNT = {
  url: "https://www.producthunt.com/posts/csskit?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-csskit",
  badge:
    "https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1357632&theme=light",
}

/**
 * The one brand color the landing page is drawn with: the app's default, so
 * the illustrations match the screenshots.
 */
export const LANDING_BRAND = DEFAULT_COLOR_SETTINGS.primary

const PRODUCTION_URL = "https://opensource-ui.nishantgaharwar.com"

/**
 * Where the site is deployed, for canonical URLs, social images and the
 * sitemap. NEXT_PUBLIC_SITE_URL overrides it (e.g. for a preview deploy);
 * local dev uses localhost so links stay on your machine.
 */
export const SITE_URL = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.NODE_ENV === "production"
      ? PRODUCTION_URL
      : "http://localhost:3000")
)

export const SITE_NAME = "csskit"
export const SITE_TITLE = "csskit · Design system generator"
export const SITE_DESCRIPTION =
  "Turn one brand color into a complete, accessible design system: OKLCH palettes, WCAG contrast checks in light and dark, a type scale, radius, shadows and spacing, exported as CSS variables, Tailwind CSS and JSON tokens. Free and open source."
export const AUTHOR = {
  name: "Nishant Gaharwar",
  url: "https://github.com/iamnishantgaharwar",
}
export const KEYWORDS = [
  "design system generator",
  "shadcn theme generator",
  "shadcn/ui",
  "Tailwind CSS theme",
  "Tailwind v4",
  "color palette generator",
  "OKLCH",
  "design tokens",
  "CSS variables",
  "WCAG contrast checker",
  "accessible colors",
  "dark mode",
  "type scale generator",
  "open source",
]

/** The social share image (app/og.png/route.ts). */
export const OG_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "csskit: one brand color in, a complete design system out. Palettes, contrast checks and design tokens.",
}
