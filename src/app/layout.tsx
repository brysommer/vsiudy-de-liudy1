import type { Metadata } from "next"
import type { ReactNode } from "react"
import { Manrope } from "next/font/google"
import { Reveal } from "@/components/Reveal"
import { SiteFooter, SiteHeader } from "@/components/SiteChrome"
import "./globals.css"

const font = Manrope({
  weight: ["300", "400", "600"],
  subsets: ["latin", "cyrillic"],
  display: "swap",
})

export const metadata: Metadata = {
  title: "Розрахунок ремонту під ключ — Всюди, де люди",
  description:
    "Орієнтовна вартість ремонтних робіт у Луцьку та Луцькому районі. Калькулятор рахує роботи без вартості матеріалів.",
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="uk">
      <body className={font.className}>
        <SiteHeader />
        {children}
        <SiteFooter />
        <Reveal />
      </body>
    </html>
  )
}
