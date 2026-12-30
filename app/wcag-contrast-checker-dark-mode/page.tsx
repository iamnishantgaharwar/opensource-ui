import type { Metadata } from "next"

import { GuidePage } from "@/components/guides/guide-page"
import { CONTRAST_GUIDE as guide } from "@/lib/guides"
import { pageMetadata } from "@/lib/metadata"

export const metadata: Metadata = pageMetadata({
  title: guide.title,
  description: guide.description,
  path: `/${guide.slug}`,
})

export default function ContrastGuidePage() {
  return <GuidePage guide={guide} />
}
