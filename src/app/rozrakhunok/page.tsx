import type { Metadata } from "next"
import { PassportWidget } from "@/components/PassportWidget"

export const metadata: Metadata = {
  title: "Розрахунок ремонту під ключ у Луцьку",
  description: "Віджет збирає паспорт ремонту і показує орієнтовну вартість: лише робота, робота з матеріалами або з меблями.",
  alternates: { canonical: "/rozrakhunok" },
}

export default function EstimatePage() {
  return (
    <main>
      <PassportWidget />
    </main>
  )
}
