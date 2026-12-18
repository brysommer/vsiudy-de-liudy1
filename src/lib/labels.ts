import type {
  BathType,
  CeilingFinish,
  CeilingHeight,
  DoorKind,
  FloorFinish,
  HeatingChoice,
  LightingKind,
  RoomFinish,
  RoomInput,
  ScreedCondition,
  SkirtingKind,
  TileSize,
  ToiletType,
  WallColor,
  WallCondition,
  WallFinish,
} from "@/lib/types"

export const wallConditionLabel: Record<WallCondition, string> = {
  demolition: "Потрібен демонтаж",
  plastered: "Штукатурені стіни",
  bare: "Стіни без штукатурки",
}

export const screedConditionLabel: Record<ScreedCondition, string> = {
  demolition: "Потрібен демонтаж стяжки",
  ready: "Стяжка готова",
  pour: "Потрібно залити стяжку",
}

export const heatingLabel: Record<HeatingChoice, string> = {
  keep: "Залишити наявне опалення",
  warm_floor: "Тепла підлога",
}

export const ceilingHeightLabel: Record<CeilingHeight, string> = {
  up_to_3: "до 3 м",
  from_3: "від 3 м",
}

export const kitchenTypeLabel = {
  separate: "Окрема кухня",
  studio: "Кухня-студія",
} as const

export const ceilingLabel: Record<CeilingFinish, string> = {
  suspended: "Підвісна",
  stretch: "Натяжна",
  loft: "Лофт",
}

export const wallFinishLabel: Record<WallFinish, string> = {
  paint: "Фарбування",
  decorative_plaster: "Декоративна штукатурка",
  wallpaper: "Шпалери",
}

export const wallColorLabel: Record<WallColor, string> = {
  sand: "Пісочний",
  warm_gray: "Теплий сірий",
  light: "Світлий",
  white: "Білий",
  sage: "Шавлія",
  graphite: "Графіт",
}

export const wallColorHex: Record<WallColor, string> = {
  sand: "#c4b49a",
  warm_gray: "#8a8175",
  light: "#e6e2dc",
  white: "#f4f1ec",
  sage: "#7f8a78",
  graphite: "#3a3f44",
}

export const floorLabel: Record<FloorFinish, string> = {
  vinyl: "Вініл",
  laminate: "Ламінат",
  parquet: "Паркетна дошка",
  tile: "Плитка",
}

export const lightingLabel: Record<LightingKind, string> = {
  spots: "Точкове",
  surface: "Накладне",
  tracks: "Треки",
  chandelier: "Люстра",
}

export const skirtingLabel: Record<SkirtingKind, string> = {
  aluminum: "Алюмінієвий",
  mdf: "МДФ",
  hidden: "Прихованого монтажу",
}

export const doorLabel: Record<DoorKind, string> = {
  standard: "Звичайні",
  hidden: "Прихованого монтажу",
  none: "Без дверей",
}

export const tileSizeLabel: Record<TileSize, string> = {
  sm: "Мала",
  md: "Середня",
  lg: "Велика",
}

export const bathLabel: Record<BathType, string> = {
  bath: "Ванна",
  shower: "Душова кабіна",
}

export const toiletLabel: Record<ToiletType, string> = {
  standard: "Звичайний",
  wall_hung: "Підвісний",
}

function wallText(finish: RoomFinish): string {
  const finishName = wallFinishLabel[finish.walls].toLowerCase()
  if (finish.walls !== "paint") return finishName
  return `${finishName}, ${wallColorLabel[finish.wallColor].toLowerCase()}`
}

export function describeRoom(room: RoomInput): string {
  if (room.type === "bathroom") {
    return [
      `стеля: ${ceilingLabel[room.finish.ceiling].toLowerCase()}`,
      `плитка на стіни: ${tileSizeLabel[room.finish.tileWall].toLowerCase()}`,
      `плитка на підлогу: ${tileSizeLabel[room.finish.tileFloor].toLowerCase()}`,
      `світло: ${lightingLabel[room.finish.lighting].toLowerCase()}`,
      `двері: ${doorLabel[room.finish.doors].toLowerCase()}`,
      bathLabel[room.finish.bath].toLowerCase(),
      `унітаз: ${toiletLabel[room.finish.toilet].toLowerCase()}`,
    ].join("; ")
  }

  return [
    `стеля: ${ceilingLabel[room.finish.ceiling].toLowerCase()}`,
    `стіни: ${wallText(room.finish)}`,
    `підлога: ${floorLabel[room.finish.floor].toLowerCase()}`,
    `світло: ${lightingLabel[room.finish.lighting].toLowerCase()}`,
    `плінтус: ${skirtingLabel[room.finish.skirting].toLowerCase()}`,
    `двері: ${doorLabel[room.finish.doors].toLowerCase()}`,
  ].join("; ")
}
