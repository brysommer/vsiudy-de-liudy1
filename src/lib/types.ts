export const WALL_CONDITIONS = ["demolition", "plastered", "bare"] as const
export type WallCondition = (typeof WALL_CONDITIONS)[number]

export const SCREED_CONDITIONS = ["demolition", "ready", "pour"] as const
export type ScreedCondition = (typeof SCREED_CONDITIONS)[number]

export const HEATING_CHOICES = ["keep", "warm_floor"] as const
export type HeatingChoice = (typeof HEATING_CHOICES)[number]

export const CEILING_HEIGHTS = ["up_to_3", "from_3"] as const
export type CeilingHeight = (typeof CEILING_HEIGHTS)[number]

export const KITCHEN_TYPES = ["separate", "studio"] as const
export type KitchenType = (typeof KITCHEN_TYPES)[number]

export const ROOM_TYPES = ["kitchen", "room", "corridor", "bathroom"] as const
export type RoomType = (typeof ROOM_TYPES)[number]

export const CEILINGS = ["suspended", "stretch", "loft"] as const
export type CeilingFinish = (typeof CEILINGS)[number]

export const WALL_FINISHES = ["paint", "decorative_plaster", "wallpaper"] as const
export type WallFinish = (typeof WALL_FINISHES)[number]

export const WALL_COLORS = ["sand", "warm_gray", "light", "white", "sage", "graphite"] as const
export type WallColor = (typeof WALL_COLORS)[number]

export const FLOORS = ["vinyl", "laminate", "parquet", "tile"] as const
export type FloorFinish = (typeof FLOORS)[number]

export const LIGHTING = ["spots", "surface", "tracks", "chandelier"] as const
export type LightingKind = (typeof LIGHTING)[number]

export const SKIRTINGS = ["aluminum", "mdf", "hidden"] as const
export type SkirtingKind = (typeof SKIRTINGS)[number]

export const DOORS = ["standard", "hidden", "none"] as const
export type DoorKind = (typeof DOORS)[number]

export const TILE_SIZES = ["sm", "md", "lg"] as const
export type TileSize = (typeof TILE_SIZES)[number]

export const BATH_TYPES = ["bath", "shower"] as const
export type BathType = (typeof BATH_TYPES)[number]

export const TOILET_TYPES = ["standard", "wall_hung"] as const
export type ToiletType = (typeof TOILET_TYPES)[number]

export interface RoomFinish {
  ceiling: CeilingFinish
  walls: WallFinish
  wallColor: WallColor
  floor: FloorFinish
  lighting: LightingKind
  skirting: SkirtingKind
  doors: DoorKind
  tileWall: TileSize
  tileFloor: TileSize
  bath: BathType
  toilet: ToiletType
}

export interface RoomInput {
  id: string
  type: RoomType
  name: string
  area: number
  finish: RoomFinish
}

export interface CalculatorInput {
  wall: WallCondition
  screed: ScreedCondition
  heating: HeatingChoice
  ceilingHeight: CeilingHeight
  rooms: RoomInput[]
}

export type Unit = "m2" | "lm" | "pcs"

export interface LineItem {
  id: string
  group: string
  title: string
  quantity: number
  unit: Unit
  unitPrice: number
  total: number
}

export interface Estimate {
  items: LineItem[]
  total: number
  floorArea: number
  wallArea: number
  heightM: number
}
