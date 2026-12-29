import type { Metadata } from "next"
import type { ReactNode } from "react"
import { Manrope } from "next/font/google"
import { JsonLd } from "@/components/JsonLd"
import { Reveal } from "@/components/Reveal"
import { SiteFooter, SiteHeader } from "@/components/SiteChrome"
import { siteName, siteUrl } from "@/config/seo"
import "./globals.css"

const font = Manrope({
  weight: ["300", "400", "600"],
  subsets: ["latin", "cyrillic"],
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Ремонт під ключ у Луцьку — Всюди, де люди",
    template: "%s — Всюди, де люди",
  },
  description:
    "Ремонт під ключ у Луцьку та Луцькому районі. Розрахунок показує орієнтовну вартість робіт без матеріалів.",
  alternates: { canonical: "/" },
  openGraph: {
    locale: "uk_UA",
    type: "website",
    siteName,
    title: "Ремонт під ключ у Луцьку — Всюди, де люди",
    description:
      "Ремонт під ключ у Луцьку та Луцькому районі. Розрахунок показує орієнтовну вартість робіт без матеріалів.",
  },
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="uk">
      <body className={font.className}>
        <JsonLd />
        <SiteHeader />
        {children}
        <SiteFooter />
        <Reveal />
      </body>
    </html>
  )
}
