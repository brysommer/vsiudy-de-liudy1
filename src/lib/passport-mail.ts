import { brand } from "@/config/brand"
import { formatMoney, formatPhone } from "@/lib/format"
import type { PassportEstimate } from "@/lib/passport-types"

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

export function renderPassportEmail(id: string, estimate: PassportEstimate, pdfUrl: string) {
  const lead = estimate.lead
  const phone = lead.phone ? formatPhone(lead.phone) : ""
  const when = new Intl.DateTimeFormat("uk-UA", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Europe/Kyiv",
  }).format(new Date())
  const subject = `Паспорт ремонту: ${lead.name}, ${formatMoney(estimate.min)} – ${formatMoney(estimate.max)}`
  const lines = [
    "Нова заявка з паспорта ремонту «Всюди, де люди»",
    `Час: ${when}`,
    `Документ: ${id}`,
    `Ім’я: ${lead.name}`,
    `Телефон: ${phone}`,
    `Об’єкт: ${lead.city}, ${lead.totalAreaM2} м²`,
    `Рівень: ${estimate.levelLabel}`,
    `Склад: ${estimate.lead.scope === "works_materials_furniture" ? "робота + матеріали + меблі" : estimate.lead.scope === "works_materials" ? "робота + матеріали" : "лише робота"}`,
    `Вилка: ${formatMoney(estimate.min)} – ${formatMoney(estimate.max)}`,
    `PDF: ${pdfUrl}`,
    "",
    lead.comment ? `Коментар: ${lead.comment}` : "Коментар: немає",
    estimate.priceNote,
  ]

  const html = `<div style="font-family:Arial,sans-serif;color:#333;line-height:1.45">
    <h1 style="font-size:20px">Нова заявка з паспорта ремонту</h1>
    <p>${escapeHtml(when)}</p>
    <p><strong>${escapeHtml(lead.name)}</strong><br>${escapeHtml(phone)}</p>
    <p>${escapeHtml(lead.city)} · ${lead.totalAreaM2} м² · ${escapeHtml(estimate.levelLabel)}</p>
    <p><strong>${escapeHtml(formatMoney(estimate.min))} – ${escapeHtml(formatMoney(estimate.max))}</strong></p>
    <p>${escapeHtml(estimate.priceNote)}</p>
    <p><a href="${escapeHtml(pdfUrl)}">Відкрити PDF</a></p>
    <p>${escapeHtml(brand.name)}</p>
  </div>`

  return { subject, text: lines.join("\n"), html }
}
