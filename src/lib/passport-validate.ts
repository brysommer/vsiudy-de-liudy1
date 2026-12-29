import { normalizePhone } from "@/lib/format"
import type { FinishLevel } from "@/config/works-rates"
import type {
  ConditionFallback,
  ConditionType,
  KitchenLayout,
  PassportLead,
  PropertyType,
  ScopeKind,
  StartWindow,
  VacateChoice,
} from "@/lib/passport-types"

const NAME_RE = /^[A-Za-zА-Яа-яІіЇїЄєҐґ'’ʼ\-\s]{2,60}$/

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : ""
}

function asList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.map((item) => String(item)).filter(Boolean).slice(0, 16)
}

function asBoolOrNull(value: unknown): boolean | null {
  if (value === true || value === false) return value
  return null
}

function asNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value.replace(",", "."))
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value) ? (value as T) : fallback
}

function parseScope(value: unknown): ScopeKind {
  if (value === "works_materials" || value === "works_materials_furniture" || value === "works") return value
  return "works"
}

export function parsePassportLead(body: unknown, requireContact: boolean): { ok: true; lead: PassportLead } | { ok: false; message: string } {
  if (!body || typeof body !== "object") return { ok: false, message: "Некоректні дані заявки." }
  const raw = body as Record<string, unknown>
  const area = asNumber(raw.totalAreaM2)
  if (!area || area < 10 || area > 1000) return { ok: false, message: "Вкажіть загальну площу від 10 до 1000 м²." }

  const name = asString(raw.name)
  const phoneRaw = asString(raw.phone)
  const phone = phoneRaw ? normalizePhone(phoneRaw) : null
  if (requireContact) {
    if (!NAME_RE.test(name)) return { ok: false, message: "Вкажіть ім’я." }
    if (!phone) return { ok: false, message: "Вкажіть телефон." }
  }

  const finish = asString(raw.finishLevelFallback)
  const lead: PassportLead = {
    name: name || "Клієнт",
    phone: phone || "",
    hasProject: Boolean(raw.hasProject),
    projectFiles: asList(raw.projectFiles),
    hasPlan: Boolean(raw.hasPlan),
    planFiles: asList(raw.planFiles),
    knowsOnlyTotalArea: Boolean(raw.knowsOnlyTotalArea),
    totalAreaM2: Math.round(area * 10) / 10,
    kitchenAreaM2: asNumber(raw.kitchenAreaM2),
    bathroomAreaM2: asNumber(raw.bathroomAreaM2),
    bathroomCount: Math.max(1, Math.round(asNumber(raw.bathroomCount) || 1)),
    roomCount: Math.max(0, Math.round(asNumber(raw.roomCount) || 0)),
    kitchenLayout: oneOf<KitchenLayout>(raw.kitchenLayout, ["separate", "studio", ""], ""),
    propertyType: oneOf<PropertyType>(raw.propertyType, ["apartment", "house"], "apartment"),
    conditionType: oneOf<ConditionType>(raw.conditionType, ["new", "secondary"], "secondary"),
    city: asString(raw.city) || "Луцьк",
    isDistrict: Boolean(raw.isDistrict),
    currentPhotos: asList(raw.currentPhotos),
    conditionFallback: oneOf<ConditionFallback>(raw.conditionFallback, ["shell", "lived", "demo", ""], ""),
    hasScreed: asBoolOrNull(raw.hasScreed),
    hasPlaster: asBoolOrNull(raw.hasPlaster),
    referenceImages: asList(raw.referenceImages),
    finishLevelFallback: finish === "calm" || finish === "modern" || finish === "complex" ? (finish as FinishLevel) : "",
    scope: parseScope(raw.scope),
    startWindow: oneOf<StartWindow>(raw.startWindow, ["soon", "year", "later"], "later"),
    canVacate: oneOf<VacateChoice>(raw.canVacate, ["yes", "no", "unknown"], "unknown"),
    comment: asString(raw.comment).slice(0, 1000),
  }

  return { ok: true, lead }
}
