import { readPassportPdf } from "@/lib/passport-store"

export const runtime = "nodejs"

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const pdf = await readPassportPdf(id)
  if (!pdf) return Response.json({ error: "Паспорт не знайдено." }, { status: 404 })
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${id}.pdf"`,
      "Cache-Control": "no-store",
    },
  })
}
