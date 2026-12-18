import { quantityRules } from "@/config/prices"
import { formatMoney, formatPhone, formatQty, unitLabel } from "@/lib/format"
import {
  ceilingHeightLabel,
  describeRoom,
  heatingLabel,
  screedConditionLabel,
  wallConditionLabel,
} from "@/lib/labels"
import type { Estimate } from "@/lib/types"
import type { LeadPayload } from "@/lib/validate"

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

export function renderLeadEmail(lead: LeadPayload, estimate: Estimate): {
  subject: string
  text: string
  html: string
} {
  const when = new Intl.DateTimeFormat("uk-UA", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Europe/Kyiv",
  }).format(new Date())
  const phone = formatPhone(lead.phone)
  const height = String(quantityRules.heightM[lead.input.ceilingHeight]).replace(".", ",")
  const subject = `Розрахунок ремонту: ${lead.name}, ${formatMoney(estimate.total)}`

  const lines = estimate.items.map((item) => {
    const qty = `${formatQty(item.quantity)} ${unitLabel(item.unit)} × ${formatMoney(item.unitPrice)}`
    return `${item.group} — ${item.title}: ${qty} = ${formatMoney(item.total)}`
  })

  const rooms = lead.input.rooms.map((room) => `${room.name}, ${formatQty(room.area)} м². ${describeRoom(room)}`)

  const text = [
    "Нова заявка з калькулятора «Всюди, де люди»",
    `Час: ${when}`,
    `Ім’я: ${lead.name}`,
    `Телефон: ${phone}`,
    "",
    `Стіни: ${wallConditionLabel[lead.input.wall]}`,
    `Стяжка: ${screedConditionLabel[lead.input.screed]}`,
    `Опалення: ${heatingLabel[lead.input.heating]}`,
    `Висота стелі: ${ceilingHeightLabel[lead.input.ceilingHeight]} (у розрахунку ${height} м)`,
    `Площа підлоги: ${formatQty(estimate.floorArea)} м²`,
    `Площа стін (наближено): ${formatQty(estimate.wallArea)} м²`,
    "",
    "Кімнати",
    ...rooms,
    "",
    "Кошторис (лише роботи, без матеріалів)",
    ...lines,
    "",
    `Разом: ${formatMoney(estimate.total)}`,
    "Згода на обробку даних: так",
  ].join("\n")

  const rows = estimate.items
    .map((item) => {
      const qty = `${formatQty(item.quantity)} ${unitLabel(item.unit)} × ${formatMoney(item.unitPrice)}`
      return `<tr>
        <td style="padding:8px 0;border-bottom:1px solid #eee">
          <div style="color:#a35d06;font-size:12px">${escapeHtml(item.group)}</div>
          <strong>${escapeHtml(item.title)}</strong><br>
          <span style="color:#666">${escapeHtml(qty)}</span>
        </td>
        <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;white-space:nowrap"><strong>${escapeHtml(formatMoney(item.total))}</strong></td>
      </tr>`
    })
    .join("")

  const html = `<div style="font-family:Arial,sans-serif;color:#333;line-height:1.45">
    <h1 style="font-size:20px">Нова заявка з калькулятора</h1>
    <p>${escapeHtml(when)}</p>
    <p><strong>${escapeHtml(lead.name)}</strong><br>${escapeHtml(phone)}</p>
    <ul>
      <li>Стіни: ${escapeHtml(wallConditionLabel[lead.input.wall])}</li>
      <li>Стяжка: ${escapeHtml(screedConditionLabel[lead.input.screed])}</li>
      <li>Опалення: ${escapeHtml(heatingLabel[lead.input.heating])}</li>
      <li>Висота стелі: ${escapeHtml(ceilingHeightLabel[lead.input.ceilingHeight])} (${escapeHtml(height)} м)</li>
    </ul>
    <p>${escapeHtml(rooms.join(" "))}</p>
    <table style="width:100%;border-collapse:collapse">${rows}</table>
    <p style="font-size:18px"><strong>Разом: ${escapeHtml(formatMoney(estimate.total))}</strong></p>
    <p>Лише роботи, без матеріалів. Сума орієнтовна.</p>
  </div>`

  return { subject, text, html }
}
