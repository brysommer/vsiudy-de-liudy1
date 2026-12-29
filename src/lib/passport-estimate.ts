import { quantityRules } from "@/config/prices"
import { ratesOf, type RegionRates } from "@/config/pricebook"
import {
  budgetShares,
  finishLabels,
  finishPackages,
  furniturePlaceholders,
  furniturePriceNote,
  materialsPriceNote,
  worksPriceNote,
  worksRange,
  type FinishLevel,
} from "@/config/works-rates"
import { round1 } from "@/lib/format"
import type {
  ArticleRow,
  PassportEstimate,
  PassportLead,
  RoomRow,
  ScenarioEstimate,
} from "@/lib/passport-types"
import type { FloorFinish, TileSize, WallFinish } from "@/lib/types"

type Bound = "min" | "max"

interface SurfaceCondition {
  wall: "demolition" | "plastered" | "bare"
  screed: "demolition" | "ready" | "pour"
  heating: "keep" | "warm_floor"
}

interface RoomGeom {
  name: string
  type: "kitchen" | "room" | "corridor" | "bathroom"
  area: number
  perimeter: number
  walls: number
}

interface WorksQuote {
  total: number
  rooms: number[]
  articles: Record<string, number>
}

function addArticle(articles: Record<string, number>, name: string, qty: number, price: number): number {
  const amount = qty > 0 && price > 0 ? Math.round(qty * price) : 0
  if (amount) articles[name] = (articles[name] || 0) + amount
  return amount
}

export function finishLevelOf(lead: PassportLead): FinishLevel {
  if (lead.finishLevelFallback) return lead.finishLevelFallback
  return "modern"
}

function withGeometry(specs: Array<Omit<RoomGeom, "perimeter" | "walls">>): RoomGeom[] {
  const height = quantityRules.heightM.up_to_3
  return specs.map((room) => {
    const perimeter = round1(4 * Math.sqrt(room.area))
    return { ...room, perimeter, walls: round1(perimeter * height) }
  })
}

function roomsOf(lead: PassportLead): RoomGeom[] {
  const total = lead.totalAreaM2
  const bathCount = Math.max(1, lead.bathroomCount)
  const bathTotal = lead.bathroomAreaM2 && !lead.knowsOnlyTotalArea ? lead.bathroomAreaM2 : round1(total * 0.08)
  const bathEach = round1(bathTotal / bathCount)
  const corridor = round1(Math.min(8, Math.max(4, total * 0.12)))
  const baths: Array<Omit<RoomGeom, "perimeter" | "walls">> = []
  for (let index = 0; index < bathCount; index += 1) {
    baths.push({
      name: bathCount > 1 ? `Санвузол ${index + 1}` : "Санвузол",
      type: "bathroom",
      area: bathEach,
    })
  }

  if (lead.kitchenLayout && lead.roomCount > 0) {
    const livingCount = lead.kitchenLayout === "studio" ? Math.max(1, lead.roomCount) : lead.roomCount
    const extraRooms = lead.kitchenLayout === "studio" ? Math.max(0, livingCount - 1) : livingCount
    const kitchenShare = lead.kitchenLayout === "studio" ? 0.28 : 0.16
    const kitchen = round1(total * kitchenShare)
    let living = round1(total - kitchen - bathEach * bathCount - corridor)
    if (living < 8) living = 8
    const specs: Array<Omit<RoomGeom, "perimeter" | "walls">> = [
      {
        name: lead.kitchenLayout === "studio" ? "Кухня-вітальня" : "Кухня",
        type: "kitchen",
        area: kitchen,
      },
    ]
    if (lead.kitchenLayout === "studio") {
      if (extraRooms === 0) {
        specs[0].area = round1(kitchen + living)
      } else {
        const studioArea = round1(living * 0.5)
        const otherEach = round1((living - studioArea) / extraRooms)
        specs[0].area = round1(kitchen + studioArea)
        for (let index = 0; index < extraRooms; index += 1) {
          specs.push({
            name: extraRooms > 1 ? `Кімната ${index + 1}` : "Кімната",
            type: "room",
            area: otherEach,
          })
        }
      }
    } else {
      const each = round1(living / livingCount)
      for (let index = 0; index < livingCount; index += 1) {
        specs.push({
          name: livingCount > 1 ? `Кімната ${index + 1}` : "Кімната",
          type: "room",
          area: each,
        })
      }
    }
    specs.push({ name: "Коридор", type: "corridor", area: corridor }, ...baths)
    return withGeometry(specs)
  }

  const kitchen = lead.kitchenAreaM2 && !lead.knowsOnlyTotalArea ? lead.kitchenAreaM2 : round1(total * 0.16)
  let living = round1(total - kitchen - bathEach * bathCount - corridor)
  if (living < 8) living = 8

  const specs: Array<Omit<RoomGeom, "perimeter" | "walls">> = [
    { name: "Кухня", type: "kitchen", area: kitchen },
    { name: living > 22 ? "Вітальня" : "Житлова кімната", type: "room", area: living > 22 ? round1(living * 0.55) : living },
  ]
  if (living > 22) specs.push({ name: "Спальня", type: "room", area: round1(living - living * 0.55) })
  specs.push({ name: "Коридор", type: "corridor", area: corridor }, ...baths)
  return withGeometry(specs)
}

function conditionOf(lead: PassportLead, bound: Bound): SurfaceCondition {
  if (lead.conditionFallback === "shell") {
    return {
      wall: lead.hasPlaster ? "plastered" : "bare",
      screed: lead.hasScreed ? "ready" : "pour",
      heating: "keep",
    }
  }
  if (lead.conditionFallback === "demo" || (lead.conditionType === "secondary" && bound === "max")) {
    return {
      wall: "demolition",
      screed: "demolition",
      heating: bound === "max" ? "warm_floor" : "keep",
    }
  }
  if (bound === "min") return { wall: "plastered", screed: "ready", heating: "keep" }
  if (lead.conditionFallback === "lived" || lead.currentPhotos.length > 0) {
    return { wall: "bare", screed: "pour", heating: "keep" }
  }
  return { wall: "demolition", screed: "demolition", heating: "keep" }
}

function floorRate(rates: RegionRates, floor: FloorFinish): number {
  if (floor === "vinyl") return rates.vinyl
  if (floor === "parquet") return rates.parquet
  if (floor === "tile") return rates.tileFloor
  return rates.laminate
}

function wallFinishRate(rates: RegionRates, walls: WallFinish): number {
  if (walls === "wallpaper") return rates.wallpaper
  if (walls === "decorative_plaster") return rates.decorativePlaster
  return 0
}

function tileRate(rates: RegionRates, tile: TileSize): number {
  return tile === "lg" ? rates.tileLarge : rates.tileWall
}

function worksQuote(lead: PassportLead, level: FinishLevel, bound: Bound): WorksQuote {
  const pack = finishPackages[level]
  const condition = conditionOf(lead, bound)
  const rates = ratesOf(lead.isDistrict)
  const rooms = roomsOf(lead)
  const floorArea = round1(rooms.reduce((sum, room) => sum + room.area, 0))
  const wallArea = round1(rooms.reduce((sum, room) => sum + room.walls, 0))
  const articles: Record<string, number> = {}
  const roomAmounts = rooms.map(() => 0)
  let sum = 0

  const take = (name: string, qty: number, price: number) => {
    const amount = addArticle(articles, name, qty, price)
    sum += amount
    return amount
  }

  if (condition.wall === "demolition") {
    take("Демонтаж і вивіз", wallArea, rates.demoPlaster)
    take("Демонтаж і вивіз", wallArea, rates.demoWallpaper)
    take("Демонтаж і вивіз", rooms.length, rates.demoDoor)
  }
  if (condition.screed === "demolition") {
    take("Демонтаж і вивіз", floorArea, rates.demoScreed)
    take("Демонтаж і вивіз", floorArea, rates.demoLaminate)
    take("Демонтаж і вивіз", 1, rates.wasteHaul)
  } else if (condition.wall === "demolition") {
    take("Демонтаж і вивіз", 1, rates.wasteHaul)
  }

  if (condition.wall === "demolition" || condition.wall === "bare") {
    take("Вирівнювання основ", wallArea, rates.primerWall)
    take("Вирівнювання основ", wallArea, rates.plaster)
    take("Вирівнювання основ", wallArea, rates.grindWall)
  }
  if (condition.wall !== "plastered" || pack.walls === "paint") {
    take("Вирівнювання основ", wallArea, rates.puttyStart)
    take("Вирівнювання основ", wallArea, rates.puttyFinish)
  }
  if (condition.screed === "demolition" || condition.screed === "pour") {
    take("Вирівнювання основ", floorArea, rates.primerFloor)
    take("Вирівнювання основ", floorArea, rates.screed)
    take("Вирівнювання основ", floorArea, rates.selfLevel)
  }
  if (condition.heating === "warm_floor") take("Підлога", floorArea, rates.warmFloor)

  rooms.forEach((room, index) => {
    let roomSum = 0
    const addRoom = (name: string, qty: number, price: number) => {
      const amount = take(name, qty, price)
      roomSum += amount
    }

    if (pack.ceiling === "suspended") {
      addRoom("Стеля", room.area, rates.gklCeiling)
      addRoom("Стеля", room.area, rates.primerCeiling)
      addRoom("Стеля", room.area, rates.puttyCeilingRough)
      addRoom("Стеля", room.area, rates.puttyCeilingFinish)
      addRoom("Стеля", room.area, rates.paintCeiling)
    } else {
      addRoom("Стеля", room.area, rates.stretchCeiling)
    }

    if (room.type === "bathroom") {
      const tile = tileRate(rates, pack.tile as TileSize)
      addRoom("Плитка", room.area, rates.waterproofFloor)
      addRoom("Плитка", room.walls, rates.waterproofTile)
      addRoom("Плитка", room.walls, tile)
      addRoom("Плитка", room.area, pack.tile === "lg" ? rates.tileLarge : rates.tileFloor)
      addRoom("Плитка", room.walls + room.area, rates.tileGrout)
    } else {
      const walls = pack.walls as WallFinish
      if (walls === "paint") {
        addRoom("Стіни", room.walls, rates.fiberglassWall)
      } else if (walls === "wallpaper") {
        addRoom("Стіни", room.walls, rates.primerWallpaper)
        addRoom("Стіни", room.walls, rates.wallpaper)
      } else {
        addRoom("Стіни", room.walls, wallFinishRate(rates, walls))
      }
      const floor = pack.floor as FloorFinish
      addRoom("Підлога", room.area, floorRate(rates, floor))
      if (floor === "laminate") addRoom("Підлога", room.area, rates.laminateUnderlay)
      addRoom("Підлога", room.perimeter, pack.skirting === "mdf" || pack.skirting === "hidden" ? rates.skirtingMdf : rates.skirtingPlastic)
    }

    const water = room.type === "kitchen" ? quantityRules.waterPoints.kitchen : room.type === "bathroom" ? quantityRules.waterPoints.bathroom : 0
    if (water) addRoom("Сантехніка", water, rates.waterPoint)
    if (room.type === "kitchen") {
      addRoom("Сантехніка", 1, rates.sink)
      addRoom("Сантехніка", 1, rates.mixer)
    }
    if (room.type === "bathroom") {
      addRoom("Сантехніка", 1, pack.bath === "bath" ? rates.bath : rates.shower)
      addRoom("Сантехніка", 1, pack.toilet === "standard" ? rates.toiletFloor : rates.toiletWall)
      addRoom("Сантехніка", 1, rates.mixer)
      addRoom("Сантехніка", 1, rates.sink)
    }
    roomAmounts[index] = roomSum
  })

  return { total: sum, rooms: roomAmounts, articles }
}

function worksTotal(lead: PassportLead, level: FinishLevel, bound: Bound): number {
  return worksQuote(lead, level, bound).total
}

function furnitureRange(lead: PassportLead, level: FinishLevel): { min: number; max: number } {
  const pack = furniturePlaceholders[level]
  const rooms = Math.max(1, lead.roomCount || 2)
  return {
    min: pack.kitchenMin + pack.roomMin * rooms,
    max: pack.kitchenMax + pack.roomMax * rooms,
  }
}

export function priceNoteFor(scope: PassportLead["scope"]): string {
  if (scope === "works_materials") return materialsPriceNote
  if (scope === "works_materials_furniture") return furniturePriceNote
  return worksPriceNote
}

export function scopeLabel(scope: PassportLead["scope"]): string {
  if (scope === "works_materials") return "робота + матеріали"
  if (scope === "works_materials_furniture") return "робота + матеріали + меблі"
  return "лише робота"
}

function applyRange(lead: PassportLead, level: FinishLevel): { min: number; max: number } {
  let min = worksTotal(lead, level, "min")
  let max = worksTotal(lead, level, "max")
  if (max < min) max = min

  if (lead.propertyType === "house") {
    min *= worksRange.houseMinFactor
    max *= worksRange.houseMaxFactor
  }

  const detailed =
    lead.hasProject ||
    lead.hasPlan ||
    (lead.roomCount > 0 && Boolean(lead.kitchenLayout)) ||
    (!lead.knowsOnlyTotalArea && Boolean(lead.kitchenAreaM2) && Boolean(lead.bathroomAreaM2))
  const visual = lead.currentPhotos.length > 0 || lead.referenceImages.length > 0 || lead.hasProject
  if (!detailed) {
    min *= worksRange.onlyTotalMinFactor
    max *= worksRange.onlyTotalMaxFactor
  }
  if (!visual) {
    min *= worksRange.noVisualMinFactor
    max *= worksRange.noVisualMaxFactor
  }

  if (lead.scope === "works_materials" || lead.scope === "works_materials_furniture") {
    min += min * (budgetShares.materials / budgetShares.works)
    max += max * (budgetShares.materials / budgetShares.works)
  }
  if (lead.scope === "works_materials_furniture") {
    const furniture = furnitureRange(lead, level)
    min += furniture.min
    max += furniture.max
  }

  return { min, max }
}

function areaSource(lead: PassportLead): string {
  if (lead.hasProject) return "площа з брифу, проєкт додано"
  if (lead.hasPlan) return "площа з брифу, план додано"
  if (lead.knowsOnlyTotalArea) return "відома лише загальна площа"
  if (lead.kitchenLayout && lead.roomCount > 0) return "склад приміщень з відповідей клієнта"
  return "площі з відповідей клієнта"
}

export function insightText(lead: PassportLead): string {
  if (lead.hasProject) return "Проєкт уже є, тому паспорт спирається на ваші аркуші й коротший бриф."
  if (lead.referenceImages.length) return "Референси вже є. У паспорті зафіксовано бажаний рівень робіт і що саме тримає бюджет."
  if (lead.currentPhotos.length) return "Фото об’єкта додані. На замірі звіримо санвузол, стіни і обсяг демонтажу."
  if (lead.knowsOnlyTotalArea) return "Зараз є лише загальна площа, тому вилка ширша. План або фото її звузять."
  if (lead.kitchenLayout && lead.roomCount > 0) return "Склад кімнат уже є. Паспорт показує сценарії робіт, зони і що часто забувають закласти."
  return "База вже є. Паспорт показує сценарії робіт, зони і що часто забувають закласти."
}

function splitAmount(total: number, shares: number[]): number[] {
  const amounts = shares.map((share) => Math.round(total * share))
  const drift = Math.round(total) - amounts.reduce((sum, value) => sum + value, 0)
  amounts[amounts.length - 1] += drift
  return amounts
}

export function buildPassportEstimate(lead: PassportLead): PassportEstimate {
  const level = finishLevelOf(lead)
  const scenarios = {} as Record<FinishLevel, ScenarioEstimate>
  for (const key of ["calm", "modern", "complex"] as FinishLevel[]) {
    const range = applyRange(lead, key)
    scenarios[key] = {
      label: finishLabels[key],
      min: range.min,
      max: range.max,
      minPerM2: range.min / lead.totalAreaM2,
      maxPerM2: range.max / lead.totalAreaM2,
    }
  }

  const chosen = scenarios[level]
  const mid = (chosen.min + chosen.max) / 2
  const furniture = lead.scope === "works_materials_furniture" ? furnitureRange(lead, level) : { min: 0, max: 0 }
  const furnitureMid = (furniture.min + furniture.max) / 2
  const packageMid = Math.max(0, mid - furnitureMid)
  const worksMid = lead.scope === "works" ? packageMid : packageMid * budgetShares.works
  const materialsMid = lead.scope === "works" ? 0 : packageMid * budgetShares.materials
  const quoteMin = worksQuote(lead, level, "min")
  const quoteMax = worksQuote(lead, level, "max")
  const roomsGeom = roomsOf(lead)
  const roomRaw = roomsGeom.map((_, index) => ((quoteMin.rooms[index] || 0) + (quoteMax.rooms[index] || 0)) / 2)
  const roomScale = roomRaw.reduce((sum, value) => sum + value, 0) || 1
  const roomAmounts = splitAmount(
    packageMid,
    roomRaw.map((value) => value / roomScale),
  )
  const rooms: RoomRow[] = roomsGeom.map((room, index) => ({
    name: room.name,
    area: room.area,
    scope:
      room.type === "bathroom"
        ? "Гідроізоляція, плитка, сантехніка"
        : room.type === "kitchen"
          ? "Вода, підлога, стеля, оздоблення"
          : room.type === "corridor"
            ? "Вхідна зона, підлога, стеля, оздоблення"
            : "Стіни, підлога, стеля",
    amount: roomAmounts[index],
  }))

  const articleMeta = [
    ["Демонтаж і вивіз", "Зняття покриттів і вивіз"],
    ["Вирівнювання основ", "Стяжка, штукатурка, шпаклівка"],
    ["Стеля", "Натяжна або гіпсокартонна стеля"],
    ["Стіни", "Шпалери, декоративна штукатурка або підготовка під фарбу"],
    ["Підлога", "Покриття житлових зон"],
    ["Плитка", "Санвузол: гідроізоляція і облицювання"],
    ["Сантехніка", "Точки води і монтаж приладів"],
  ] as const
  const articleRaw = articleMeta.map(([name]) => ((quoteMin.articles[name] || 0) + (quoteMax.articles[name] || 0)) / 2)
  const articleScale = articleRaw.reduce((sum, value) => sum + value, 0) || 1
  const articleAmounts = splitAmount(
    worksMid,
    articleRaw.map((value) => value / articleScale),
  )
  const articles: ArticleRow[] = articleMeta
    .map((item, index) => ({
      name: item[0],
      inside: item[1],
      amount: articleAmounts[index],
    }))
    .filter((item) => item.amount > 0)
  if (materialsMid > 0) {
    articles.push({ name: "Матеріали", inside: "Чорнові та чистові матеріали", amount: Math.round(materialsMid) })
  }
  if (furnitureMid > 0) {
    articles.push({ name: "Меблі", inside: "Кухня та умеблювання кімнат", amount: Math.round(furnitureMid) })
  }

  return {
    lead,
    level,
    levelLabel: finishLabels[level],
    min: chosen.min,
    max: chosen.max,
    mid,
    priceNote: priceNoteFor(lead.scope),
    insight: insightText(lead),
    areaKnownFrom: areaSource(lead),
    scenarios,
    articles,
    rooms,
  }
}

export function publicEstimate(estimate: PassportEstimate) {
  return {
    min: estimate.min,
    max: estimate.max,
    mid: estimate.mid,
    area: estimate.lead.totalAreaM2,
    levelLabel: estimate.levelLabel,
    insight: estimate.insight,
    priceNote: estimate.priceNote,
  }
}
