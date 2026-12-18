export function round1(value: number): number {
  return Math.round(value * 10) / 10
}

export function parseArea(raw: string): number | null {
  const trimmed = raw.trim().replace(",", ".")
  if (!trimmed) return null
  const normalized = trimmed.endsWith(".") ? trimmed.slice(0, -1) : trimmed
  if (!/^\d+(\.\d+)?$/.test(normalized)) return null
  const value = Number(normalized)
  if (!Number.isFinite(value) || value < 0) return null
  return round1(value)
}

export function formatArea(value: number): string {
  const rounded = round1(value)
  if (Number.isInteger(rounded)) return String(rounded)
  return rounded.toFixed(1).replace(".", ",")
}

export function formatQty(value: number): string {
  return new Intl.NumberFormat("uk-UA", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 1,
    maximumFractionDigits: 1,
  }).format(value)
}

export function formatMoney(value: number): string {
  const formatted = new Intl.NumberFormat("uk-UA", {
    maximumFractionDigits: 0,
  }).format(Math.round(value))
  return `${formatted} грн`
}

export function unitLabel(unit: "m2" | "lm" | "pcs"): string {
  if (unit === "m2") return "м²"
  if (unit === "lm") return "м.п."
  return "шт."
}

export function nationalDigits(raw: string): string {
  let digits = raw.replace(/\D/g, "")
  if (digits.startsWith("380")) digits = digits.slice(3)
  else if (digits.startsWith("38")) digits = digits.slice(2)
  else if (digits.startsWith("80")) digits = digits.slice(2)
  else if (digits.startsWith("0")) digits = digits.slice(1)
  return digits.slice(0, 9)
}

export function normalizePhone(raw: string): string | null {
  const national = nationalDigits(raw)
  if (!/^\d{9}$/.test(national)) return null
  return `+380${national}`
}

export function formatPhone(e164: string): string {
  const digits = e164.replace(/\D/g, "")
  if (digits.length !== 12) return e164
  return `+${digits.slice(0, 2)} (${digits.slice(2, 5)}) ${digits.slice(5, 8)} ${digits.slice(8, 10)} ${digits.slice(10, 12)}`
}
