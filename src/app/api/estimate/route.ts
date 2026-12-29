import { buildPassportEstimate, publicEstimate } from "@/lib/passport-estimate"
import { parsePassportLead } from "@/lib/passport-validate"

export const runtime = "nodejs"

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
    return json({ error: "Некоректні дані заявки." }, 400)
  }

  const parsed = parsePassportLead(body, false)
  if (!parsed.ok) return json({ error: parsed.message }, 400)
  return json(publicEstimate(buildPassportEstimate(parsed.lead)))
}
