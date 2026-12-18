import type { KitchenType, RoomFinish, RoomType } from "@/lib/types"
import { formatArea, round1 } from "@/lib/format"

export interface Composition {
  kitchenType: KitchenType
  roomCount: number
  corridorCount: number
  bathroomCount: number
}

export interface RoomDraft {
  id: string
  type: RoomType
  name: string
  areaRaw: string
  finish: RoomFinish
}

export const initialComposition: Composition = {
  kitchenType: "separate",
  roomCount: 2,
  corridorCount: 1,
  bathroomCount: 1,
}

export function defaultFinish(type: RoomType): RoomFinish {
  return {
    ceiling: "stretch",
    walls: "paint",
    wallColor: "warm_gray",
    floor: "laminate",
    lighting: type === "room" ? "chandelier" : "spots",
    skirting: "mdf",
    doors: "standard",
    tileWall: "md",
    tileFloor: "md",
    bath: "bath",
    toilet: "standard",
  }
}

function weightOf(type: RoomType, kitchenType: KitchenType): number {
  if (type === "kitchen") return kitchenType === "studio" ? 28 : 16
  if (type === "room") return 20
  if (type === "corridor") return 8
  return 6
}

export function distributeAreas(total: number, weights: number[]): number[] {
  if (weights.length === 0) return []
  const safe = weights.map((weight) => (weight > 0 ? weight : 0))
  const sum = safe.reduce((left, right) => left + right, 0)
  if (sum <= 0 || total <= 0) return weights.map(() => 0)

  const tenths = Math.round(round1(total) * 10)
  const raw = safe.map((weight) => Math.floor((tenths * weight) / sum))
  let used = raw.reduce((left, right) => left + right, 0)
  const order = raw
    .map((_, index) => index)
    .sort((a, b) => safe[b] - safe[a] || a - b)

  let cursor = 0
  while (used < tenths && order.length > 0) {
    raw[order[cursor % order.length]] += 1
    used += 1
    cursor += 1
    if (cursor > tenths + order.length) break
  }

  return raw.map((value) => value / 10)
}

function buildSpecs(composition: Composition): Array<Pick<RoomDraft, "id" | "type" | "name">> {
  const specs: Array<Pick<RoomDraft, "id" | "type" | "name">> = [
    {
      id: "kitchen-1",
      type: "kitchen",
      name: composition.kitchenType === "studio" ? "Кухня-студія" : "Кухня",
    },
  ]

  for (let index = 0; index < composition.roomCount; index += 1) {
    specs.push({
      id: `room-${index + 1}`,
      type: "room",
      name: composition.roomCount > 1 ? `Кімната ${index + 1}` : "Кімната",
    })
  }

  for (let index = 0; index < composition.corridorCount; index += 1) {
    specs.push({
      id: `corridor-${index + 1}`,
      type: "corridor",
      name: composition.corridorCount > 1 ? `Коридор ${index + 1}` : "Коридор",
    })
  }

  for (let index = 0; index < composition.bathroomCount; index += 1) {
    specs.push({
      id: `bathroom-${index + 1}`,
      type: "bathroom",
      name: composition.bathroomCount > 1 ? `Санвузол ${index + 1}` : "Санвузол",
    })
  }

  return specs
}

export function relayout(prev: RoomDraft[], composition: Composition, total: number | null): RoomDraft[] {
  const specs = buildSpecs(composition)
  const areas =
    total === null
      ? []
      : distributeAreas(
          total,
          specs.map((spec) => weightOf(spec.type, composition.kitchenType)),
        )

  return specs.map((spec, index) => {
    const previous = prev.find((room) => room.id === spec.id)
    return {
      id: spec.id,
      type: spec.type,
      name: spec.name,
      areaRaw: total === null ? "" : formatArea(areas[index] ?? 0),
      finish: previous && previous.type === spec.type ? previous.finish : defaultFinish(spec.type),
    }
  })
}
