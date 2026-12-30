import Link from "next/link"

import { BritneyFont } from "@/components/britney-font"
import { CodeBlock } from "@/components/export/code-block"
import { SiteFooter } from "@/components/landing/site-footer"
import { LogoWordmark } from "@/components/logo-wordmark"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { Guide } from "@/lib/guides"

const H2 = "font-display text-2xl leading-8 font-bold tracking-normal"

/** One search-focused page: what it does, how, a real example and an FAQ. */
export function GuidePage({ guide }: { guide: Guide }) {
  // Lets search engines show the questions as rich results.
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  }

  return (
    <div className="flex min-h-svh flex-col">
      <BritneyFont />
      <script
        type="application/ld+json"
        // Static data; escaping "<" keeps it from ever closing the tag.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <header className="border-b">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <Link
            href="/"
            className="flex items-center rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <LogoWordmark />
          </Link>
          <Button nativeButton={false} render={<Link href="/design" />}>
            Open app
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-14 px-4 py-16 sm:px-8">
        <section aria-labelledby="guide-title" className="flex flex-col gap-5">
          <h1
            id="guide-title"
            className="font-display text-[2.25rem] leading-11 font-bold tracking-normal sm:text-[3rem] sm:leading-14"
          >
            {guide.heading}
          </h1>
          {guide.intro.map((p) => (
            <p key={p} className="text-lg text-muted-foreground">
              {p}
            </p>
          ))}
          <Button
            size="lg"
            className="self-start"
            nativeButton={false}
            render={<Link href={guide.cta.href} />}
          >
            {guide.cta.label}
          </Button>
        </section>

        {guide.checks && (
          <section aria-labelledby="checks" className="flex flex-col gap-4">
            <h2 id="checks" className={H2}>
              What it checks
            </h2>
            <ul className="flex flex-col gap-3">
              {guide.checks.map((c) => (
                <li key={c.label}>
                  <span className="font-medium">{c.label}:</span>{" "}
                  <span className="text-muted-foreground">{c.text}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="how" className="flex flex-col gap-4">
          <h2 id="how" className={H2}>
            How to do it
          </h2>
          <ol className="flex list-decimal flex-col gap-3 pl-5 marker:text-muted-foreground">
            {guide.steps.map((s) => (
              <li key={s} className="pl-1">
                {s}
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="example" className="flex flex-col gap-4">
          <h2 id="example" className={H2}>
            {guide.example.heading}
          </h2>
          <p className="text-muted-foreground">{guide.example.lead}</p>
          <div className="overflow-hidden rounded-[10px] border">
            <Table>
              <TableHeader>
                <TableRow>
                  {guide.example.table.headers.map((h) => (
                    <TableHead key={h}>{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {guide.example.table.rows.map((row) => (
                  <TableRow key={row[0]}>
                    {row.map((cell, i) => (
                      <TableCell
                        key={guide.example.table.headers[i]}
                        className={i === 0 ? "font-medium" : "font-mono"}
                      >
                        {cell}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {guide.example.code && <CodeBlock file={guide.example.code} />}
          <p className="text-muted-foreground">{guide.example.after}</p>
          <Button
            variant="outline"
            className="self-start"
            nativeButton={false}
            render={<Link href={guide.example.href} />}
          >
            Open this example
          </Button>
        </section>

        <section aria-labelledby="faq" className="flex flex-col gap-4">
          <h2 id="faq" className={H2}>
            Questions, answered
          </h2>
          <Accordion defaultValue={[guide.faqs[0].q]}>
            {guide.faqs.map((f) => (
              <AccordionItem key={f.q} value={f.q} className="border-b">
                <AccordionTrigger className="py-4 text-base hover:no-underline">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="pr-8 pb-5 text-base text-muted-foreground">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
