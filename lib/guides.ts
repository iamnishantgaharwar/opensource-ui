import type { ExportFile } from "@/lib/export/shared"

/**
 * Landing pages built around one search each. Copy only names what csskit
 * really does; the example numbers come from running #4F46E5 through the
 * designer.
 */
export interface Guide {
  slug: string
  /** The <title> before " · csskit". */
  title: string
  description: string
  heading: string
  intro: string[]
  cta: { label: string; href: string }
  /** Optional list of what the tool checks, shown before the steps. */
  checks?: { label: string; text: string }[]
  steps: string[]
  example: {
    heading: string
    lead: string
    table: { headers: string[]; rows: string[][] }
    code?: ExportFile
    after: string
    /** Opens the example's theme in the designer. */
    href: string
  }
  faqs: { q: string; a: string }[]
}

// The designer with #4F46E5 as the primary color, as its Share button writes it.
const EXAMPLE_HREF = "/design?s=eyJjb2xvciI6eyJwcmltYXJ5IjoiIzRmNDZlNSJ9fQ"

export const SHADCN_THEME_GUIDE: Guide = {
  slug: "shadcn-theme-from-brand-color",
  title: "Shadcn theme from one brand color",
  description:
    "Enter one brand color and get a complete shadcn/ui theme in OKLCH, with light and dark roles, a 50 to 950 palette and WCAG checks. Free, no sign-up.",
  heading: "Turn one brand color into a shadcn/ui theme",
  intro: [
    "Type your brand color and csskit builds the whole shadcn/ui theme around it: background, foreground, card, popover, primary, secondary, muted, accent, destructive, border, ring and sidebar, each with a light and a dark value.",
    "Your color stays exactly as you typed it, and every text pair is checked against WCAG AA in both modes before you copy anything.",
  ],
  cta: { label: "Open the designer", href: "/design" },
  steps: [
    "Open the designer and type your brand color into Primary. It takes HEX, OKLCH, RGB or HSL.",
    "csskit builds an 11-step palette from 50 to 950 and keeps your exact color at its own step. Neutrals, status colors and the light and dark roles follow from it.",
    "For more color, tick Auto-suggest for Secondary, Accent or Tertiary, and pick a neutral: Tinted, Neutral, Zinc, Slate, Gray or Stone.",
    "Look at Contrast. It lists 22 text and focus pairs with their ratios in light and dark.",
    "Open Export, choose the shadcn · Tailwind v4 tab, then Copy code or Download file. Paste it over the :root, .dark and @theme inline blocks in app/globals.css. On Tailwind v3, use the Tailwind v3 tab instead.",
  ],
  example: {
    heading: "Example: #4F46E5",
    lead: "Type #4F46E5 (an indigo) into Primary and csskit keeps it at step 600 of the palette:",
    table: {
      headers: ["Step", "50", "300", "600 (your color)", "800", "950"],
      rows: [["HEX", "#F3F5FF", "#ACB6FB", "#4F46E5", "#3305B6", "#191853"]],
    },
    code: {
      filename: "globals.css",
      language: "css",
      code: `:root {
  --background: oklch(1 0 0);
  --foreground: oklch(0.144 0.02 278.254);
  --primary: oklch(0.511 0.23 276.966);
  --primary-foreground: oklch(0.985 0.001 286.375);
  /* ...every other role, the 50 to 950 palettes, shadows, radius and spacing */
}`,
    },
    after:
      "The primary button's text measures 6.03:1 in both light and dark, and all 22 pairs pass AA.",
    href: EXAMPLE_HREF,
  },
  faqs: [
    {
      q: "Why does the theme use OKLCH?",
      a: "shadcn/ui's Tailwind v4 setup moved its colors from HSL to OKLCH, so csskit writes the same format. OKLCH also keeps a palette's lightness steps even across hues.",
    },
    {
      q: "Does it work with Tailwind CSS v3?",
      a: "Yes. The Tailwind v3 tab exports the colors as HSL channels with a tailwind.config block.",
    },
    {
      q: "Can I start from the theme I already have?",
      a: "Yes. Click Import, paste your shadcn globals.css, and adjust it from there.",
    },
    {
      q: "Is it free, and does my theme leave the browser?",
      a: "It's free and open source. There's no account and no server: settings stay in your browser, and a share link carries them in the URL.",
    },
  ],
}

export const CONTRAST_GUIDE: Guide = {
  slug: "wcag-contrast-checker-dark-mode",
  title: "WCAG contrast checker for dark mode",
  description:
    "Check every text, button and focus color in your theme against WCAG AA in light and dark mode at once. 22 color pairs with ratios, free in your browser.",
  heading: "Check your theme's contrast in light and dark mode",
  intro: [
    "Most contrast checkers test one pair of colors in one mode. A theme has dozens of pairs, and dark mode is where they usually slip. csskit checks the 22 pairs your shadcn/ui components actually draw, from body text and buttons to links, alerts, the sidebar and the focus ring, in light and dark side by side, and updates the moment you change a color.",
    "It checks the colors of a theme you build or import in csskit. To test two random colors, a single-pair checker is quicker.",
  ],
  cta: { label: "Check your theme", href: "/design#contrast" },
  checks: [
    {
      label: "Text",
      text: "4.5:1 or more, the WCAG 2.1 AA level for normal text (success criterion 1.4.3).",
    },
    {
      label: "Focus ring",
      text: "3:1 or more against the background, the AA level for non-text indicators (success criterion 1.4.11).",
    },
    {
      label: "Ratings",
      text: "Each result shows its ratio and AAA (7:1 or more), AA, AA large only (3:1 to 4.5:1) or Fail. The focus ring shows Pass or Fail.",
    },
    {
      label: "Left out on purpose",
      text: "Borders and placeholder text. shadcn's own defaults sit below those levels by design, so checking them would mark every theme as failing. Check them by hand if a field relies on its border alone to be seen.",
    },
  ],
  steps: [
    "Build your theme by typing a brand color, or click Import and paste your existing globals.css.",
    "Scroll to Contrast in the designer.",
    "Read the Light and Dark columns. Each row names the pair, for example primary-foreground on primary, with its ratio and rating.",
    "Switch to Failing only to see just the pairs that need work.",
    "Change the brand color, neutral or background, and the table updates as you go. Export once everything passes.",
  ],
  example: {
    heading: "Example: #4F46E5",
    lead: "With #4F46E5 as the brand color, all 22 pairs pass, but dark mode is clearly tighter:",
    table: {
      headers: ["Pair", "Light", "Dark"],
      rows: [
        ["Primary button", "6.03:1 AA", "6.03:1 AA"],
        ["Links", "6.29:1 AA", "4.62:1 AA"],
        ["Focus ring", "6.29:1 Pass", "3.16:1 Pass"],
        ["Muted text on muted fill", "7.21:1 AAA", "5.80:1 AA"],
      ],
    },
    after:
      "The focus ring clears the 3:1 line in dark mode by only 0.16. A light-mode-only check would have shown 6.29:1 and missed that.",
    href: `${EXAMPLE_HREF}#contrast`,
  },
  faqs: [
    {
      q: "Which WCAG level does it use?",
      a: "WCAG 2.1 AA: 4.5:1 for text and 3:1 for the focus ring. Pairs that reach 7:1 are also marked AAA.",
    },
    {
      q: "Which color pairs are checked?",
      a: "Body text, text on cards and popovers, muted text, primary, secondary, accent and tertiary fills, destructive, success, warning and info fills, error text, links and visited links, toasts and tooltips, selected text, three sidebar pairs, and the focus ring.",
    },
    {
      q: "Can I check two colors of my own?",
      a: "Not as a free pair. Each palette swatch shows the best text contrast it supports, and the Contrast table checks the pairs in your theme.",
    },
    {
      q: "Is it free?",
      a: "Yes. It's free and open source, needs no sign-up, and runs entirely in your browser.",
    },
  ],
}

export const GUIDES = [SHADCN_THEME_GUIDE, CONTRAST_GUIDE] as const
