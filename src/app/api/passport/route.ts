import nodemailer from "nodemailer"
import { buildPassportEstimate, publicEstimate } from "@/lib/passport-estimate"
import { renderPassportEmail } from "@/lib/passport-mail"
import { renderPassportPdf } from "@/lib/passport-pdf"
import { newPassportId, savePassport } from "@/lib/passport-store"
import { parsePassportLead } from "@/lib/passport-validate"

export const runtime = "nodejs"
export const maxDuration = 60

const mailNotReady =
  "Пошта ще не підключена, тож лист не надіслано. Паспорт на екрані лишився — зателефонуйте нам, і ми уточнимо деталі."

function json(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  })
}

async function readRequest(request: Request): Promise<{ payload: unknown; uploads: Array<{ name: string; bytes: Buffer }> }> {
  const type = request.headers.get("content-type") || ""
  if (type.includes("multipart/form-data")) {
    const form = await request.formData()
    const raw = form.get("payload")
    const payload = typeof raw === "string" ? JSON.parse(raw) : {}
    const uploads: Array<{ name: string; bytes: Buffer }> = []
    for (const value of form.getAll("files")) {
      if (typeof value === "string") continue
      const bytes = Buffer.from(await value.arrayBuffer())
      if (bytes.length > 12 * 1024 * 1024) throw new Error("Файл завеликий.")
      uploads.push({ name: value.name || "file", bytes })
    }
    return { payload, uploads }
  }
  return { payload: await request.json(), uploads: [] }
}

async function sendMail(id: string, estimate: ReturnType<typeof buildPassportEstimate>, pdfUrl: string, pdf: Buffer) {
  const host = process.env.SMTP_HOST
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  if (!host || !user || !pass) {
    return { mailSent: false, mailMessage: mailNotReady }
  }

  const mail = renderPassportEmail(id, estimate, pdfUrl)
  const port = Number(process.env.SMTP_PORT || 465)
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465
  const to = process.env.LEAD_TO || "vsiudydeliudy@gmail.com"
  const from = process.env.LEAD_FROM || `Паспорт ремонту «Всюди, де люди» <${user}>`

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
      attachments: [{ filename: `${id}.pdf`, content: pdf, contentType: "application/pdf" }],
    })
    return { mailSent: true, mailMessage: "Заявку надіслано. Ми передзвонимо з цим паспортом." }
  } catch (error) {
    console.error("Passport mail failed", error)
    return {
      mailSent: false,
      mailMessage: "Не вдалося надіслати лист. Паспорт на екрані лишився — зателефонуйте нам.",
    }
  }
}

export async function POST(request: Request) {
  let payload: unknown
  let uploads: Array<{ name: string; bytes: Buffer }> = []
  try {
    const parsedRequest = await readRequest(request)
    payload = parsedRequest.payload
    uploads = parsedRequest.uploads
  } catch {
    return json({ error: "Некоректні дані заявки." }, 400)
  }

  const parsed = parsePassportLead(payload, true)
  if (!parsed.ok) return json({ error: parsed.message }, 400)

  try {
    const estimate = buildPassportEstimate(parsed.lead)
    const id = newPassportId()
    const pdf = await renderPassportPdf(id, estimate)
    await savePassport(
      {
        id,
        createdAt: new Date().toISOString(),
        lead: parsed.lead,
        estimate,
        files: uploads.map((file) => file.name),
      },
      pdf,
      uploads,
    )

    const origin = new URL(request.url).origin
    const pdfUrl = `${origin}/api/passport/${id}/pdf`
    const mail = await sendMail(id, estimate, pdfUrl, pdf)

    return json({
      id,
      pdfUrl: `/api/passport/${id}/pdf`,
      pdfBase64: pdf.toString("base64"),
      ...publicEstimate(estimate),
      ...mail,
    })
  } catch (error) {
    console.error("Passport build failed", error)
    return json({ error: "Не вдалося зібрати паспорт." }, 500)
  }
}
