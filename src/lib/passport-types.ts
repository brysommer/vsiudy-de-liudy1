import type { FinishLevel } from "@/config/works-rates"

export type PropertyType = "apartment" | "house"
export type ConditionType = "new" | "secondary"
export type ConditionFallback = "shell" | "lived" | "demo" | ""
export type ScopeKind = "works" | "works_materials" | "works_materials_furniture"
export type StartWindow = "soon" | "year" | "later"
export type VacateChoice = "yes" | "no" | "unknown"
export type KitchenLayout = "separate" | "studio" | ""

export interface PassportLead {
  name: string
  phone: string
  hasProject: boolean
  projectFiles: string[]
  hasPlan: boolean
  planFiles: string[]
  knowsOnlyTotalArea: boolean
  totalAreaM2: number
  kitchenAreaM2: number | null
  bathroomAreaM2: number | null
  bathroomCount: number
  roomCount: number
  kitchenLayout: KitchenLayout
  propertyType: PropertyType
  conditionType: ConditionType
  city: string
  isDistrict: boolean
  currentPhotos: string[]
  conditionFallback: ConditionFallback
  hasScreed: boolean | null
  hasPlaster: boolean | null
  referenceImages: string[]
  finishLevelFallback: FinishLevel | ""
  scope: ScopeKind
  startWindow: StartWindow
  canVacate: VacateChoice
  comment: string
}

export interface MoneyRange {
  min: number
  max: number
}

export interface ScenarioEstimate extends MoneyRange {
  label: string
  minPerM2: number
  maxPerM2: number
}

export interface ArticleRow {
  name: string
  inside: string
  amount: number
}

export interface RoomRow {
  name: string
  area: number
  scope: string
  amount: number
}

export interface PassportEstimate {
  lead: PassportLead
  level: FinishLevel
  levelLabel: string
  min: number
  max: number
  mid: number
  priceNote: string
  insight: string
  areaKnownFrom: string
  scenarios: Record<FinishLevel, ScenarioEstimate>
  articles: ArticleRow[]
  rooms: RoomRow[]
}
