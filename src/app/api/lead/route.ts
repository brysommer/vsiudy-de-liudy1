import nodemailer from "nodemailer"
import { calculate } from "@/lib/calculate"
import { renderLeadEmail } from "@/lib/lead-mail"
import { parseLead } from "@/lib/validate"

export const runtime = "nodejs"

const mailNotReady =
  "Пошта ще не підключена, тож лист не надіслано. Кошторис на екрані лишився — зателефонуйте нам, і ми уточнимо деталі."

function json(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  })
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return json({ ok: false, message: "Некоректні дані форми." }, 400)
  }

  if (body && typeof body === "object" && "company" in body) {
    const company = (body as { company?: unknown }).company
    if (typeof company === "string" && company.trim()) {
      return json({ ok: true })
    }
  }

  const parsed = parseLead(body)
  if (!parsed.ok) return json({ ok: false, message: parsed.message }, 400)

  const host = process.env.SMTP_HOST
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  if (!host || !user || !pass) {
    return json({ ok: false, code: "mail_not_configured", message: mailNotReady }, 503)
  }

  const estimate = calculate(parsed.lead.input)
  const mail = renderLeadEmail(parsed.lead, estimate)
  const port = Number(process.env.SMTP_PORT || 465)
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465
  const to = process.env.LEAD_TO || "vsiudydeliudy@gmail.com"
  const from = process.env.LEAD_FROM || `Калькулятор «Всюди, де люди» <${user}>`

  try {
    const transport = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    })
    await transport.sendMail({
      from,
      to,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
    })
  } catch (error) {
    console.error("Lead mail failed", error)
    return json(
      {
        ok: false,
        message: "Не вдалося надіслати лист. Спробуйте ще раз або зателефонуйте нам.",
      },
      502,
    )
  }

  return json({ ok: true })
}
