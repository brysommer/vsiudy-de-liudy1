import { prices, quantityRules } from "@/config/prices"
import {
  bathLabel,
  ceilingLabel,
  doorLabel,
  floorLabel,
  lightingLabel,
  skirtingLabel,
  tileSizeLabel,
  toiletLabel,
  wallFinishLabel,
} from "@/lib/labels"
import { round1 } from "@/lib/format"
import type { CalculatorInput, Estimate, LightingKind, LineItem, Unit } from "@/lib/types"

function lightingQuantity(kind: LightingKind, area: number, perimeter: number): { qty: number; unit: Unit } {
  if (kind === "spots") {
    return {
      qty: Math.max(quantityRules.spotsMin, Math.round(area / quantityRules.spotsEveryM2)),
      unit: "pcs",
    }
  }
  if (kind === "surface") {
    return {
      qty: Math.max(quantityRules.surfaceMin, Math.round(area / quantityRules.surfaceEveryM2)),
      unit: "pcs",
    }
  }
  if (kind === "tracks") {
    return {
      qty: Math.max(quantityRules.tracksMinLm, round1(perimeter * quantityRules.tracksShareOfPerimeter)),
      unit: "lm",
    }
  }
  return { qty: 1, unit: "pcs" }
}

export function calculate(input: CalculatorInput): Estimate {
  const items: LineItem[] = []
  const height = quantityRules.heightM[input.ceilingHeight]

  const geometry = input.rooms
    .filter((room) => room.area >= 1)
    .map((room) => {
      const area = round1(room.area)
      const perimeter = round1(4 * Math.sqrt(area))
      const wallArea = round1(perimeter * height)
      return { room, area, perimeter, wallArea }
    })

  const floorArea = round1(geometry.reduce((sum, item) => sum + item.area, 0))
  const wallArea = round1(geometry.reduce((sum, item) => sum + item.wallArea, 0))

  const push = (group: string, title: string, quantity: number, unit: Unit, unitPrice: number) => {
    const qty = unit === "pcs" ? Math.round(quantity) : round1(quantity)
    if (qty <= 0 || unitPrice <= 0) return
    items.push({
      id: `${items.length + 1}`,
      group,
      title,
      quantity: qty,
      unit,
      unitPrice,
      total: Math.round(qty * unitPrice),
    })
  }

  if (wallArea > 0 && input.wall === "demolition") {
    push("Підготовка", "Демонтаж штукатурки", wallArea, "m2", prices.demolitionPlaster)
    push("Підготовка", "Штукатурка", wallArea, "m2", prices.newPlaster)
  } else if (wallArea > 0 && input.wall === "bare") {
    push("Підготовка", "Штукатурка", wallArea, "m2", prices.newPlaster)
  }

  if (floorArea > 0 && input.screed === "demolition") {
    push("Підготовка", "Демонтаж стяжки", floorArea, "m2", prices.demolitionScreed)
    push("Підготовка", "Стяжка", floorArea, "m2", prices.newScreed)
  } else if (floorArea > 0 && input.screed === "pour") {
    push("Підготовка", "Стяжка", floorArea, "m2", prices.newScreed)
  }

  if (floorArea > 0 && input.heating === "warm_floor") {
    push("Опалення", "Тепла підлога", floorArea, "m2", prices.warmFloor)
  }

  for (const { room, area, perimeter, wallArea: walls } of geometry) {
    const finish = room.finish
    push(room.name, `Стеля: ${ceilingLabel[finish.ceiling]}`, area, "m2", prices.ceiling[finish.ceiling])

    if (room.type === "bathroom") {
      push(room.name, `Плитка на стіни: ${tileSizeLabel[finish.tileWall]}`, walls, "m2", prices.bathroomTile[finish.tileWall])
      push(room.name, `Плитка на підлогу: ${tileSizeLabel[finish.tileFloor]}`, area, "m2", prices.bathroomTile[finish.tileFloor])
    } else {
      push(room.name, `Стіни: ${wallFinishLabel[finish.walls]}`, walls, "m2", prices.walls[finish.walls])
      push(room.name, `Підлога: ${floorLabel[finish.floor]}`, area, "m2", prices.floor[finish.floor])
      push(room.name, `Плінтус: ${skirtingLabel[finish.skirting]}`, perimeter, "lm", prices.skirting[finish.skirting])
    }

    if (finish.doors !== "none") {
      push(room.name, `Двері: ${doorLabel[finish.doors]}`, 1, "pcs", prices.doors[finish.doors])
    }

    const light = lightingQuantity(finish.lighting, area, perimeter)
    push(room.name, `Освітлення: ${lightingLabel[finish.lighting]}`, light.qty, light.unit, prices.lighting[finish.lighting])
    push(room.name, "Електрика (чорнова і чистова)", area, "m2", prices.electricalRough + prices.electricalFinish)

    const waterPoints =
      room.type === "kitchen"
        ? quantityRules.waterPoints.kitchen
        : room.type === "bathroom"
          ? quantityRules.waterPoints.bathroom
          : 0
    if (waterPoints > 0) {
      push(room.name, "Точки води", waterPoints, "pcs", prices.waterPoint)
    }

    if (room.type === "bathroom") {
      push(
        room.name,
        bathLabel[finish.bath],
        1,
        "pcs",
        finish.bath === "bath" ? prices.bath : prices.shower,
      )
      push(
        room.name,
        `Унітаз: ${toiletLabel[finish.toilet]}`,
        1,
        "pcs",
        finish.toilet === "standard" ? prices.toiletStandard : prices.toiletWallHung,
      )
    }
  }

  return {
    items,
    total: items.reduce((sum, item) => sum + item.total, 0),
    floorArea,
    wallArea,
    heightM: height,
  }
}
