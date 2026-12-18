import type { CalculatorInput, RoomFinish, RoomInput } from "@/lib/types"
import {
  BATH_TYPES,
  CEILING_HEIGHTS,
  CEILINGS,
  DOORS,
  FLOORS,
  HEATING_CHOICES,
  LIGHTING,
  ROOM_TYPES,
  SCREED_CONDITIONS,
  SKIRTINGS,
  TILE_SIZES,
  TOILET_TYPES,
  WALL_COLORS,
  WALL_CONDITIONS,
  WALL_FINISHES,
} from "@/lib/types"
import { normalizePhone, round1 } from "@/lib/format"

const NAME_RE = /^[A-Za-zА-Яа-яІіЇїЄєҐґ'’ʼ\-\s]{2,60}$/

function isOneOf<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
}

function readFinish(value: unknown): RoomFinish | null {
  if (!value || typeof value !== "object") return null
  const finish = value as Record<string, unknown>
  if (
    !isOneOf(finish.ceiling, CEILINGS) ||
    !isOneOf(finish.walls, WALL_FINISHES) ||
    !isOneOf(finish.wallColor, WALL_COLORS) ||
    !isOneOf(finish.floor, FLOORS) ||
    !isOneOf(finish.lighting, LIGHTING) ||
    !isOneOf(finish.skirting, SKIRTINGS) ||
    !isOneOf(finish.doors, DOORS) ||
    !isOneOf(finish.tileWall, TILE_SIZES) ||
    !isOneOf(finish.tileFloor, TILE_SIZES) ||
    !isOneOf(finish.bath, BATH_TYPES) ||
    !isOneOf(finish.toilet, TOILET_TYPES)
  ) {
    return null
  }

  return {
    ceiling: finish.ceiling,
    walls: finish.walls,
    wallColor: finish.wallColor,
    floor: finish.floor,
    lighting: finish.lighting,
    skirting: finish.skirting,
    doors: finish.doors,
    tileWall: finish.tileWall,
    tileFloor: finish.tileFloor,
    bath: finish.bath,
    toilet: finish.toilet,
  }
}

function readRoom(value: unknown): RoomInput | null {
  if (!value || typeof value !== "object") return null
  const room = value as Record<string, unknown>
  if (typeof room.id !== "string" || !/^[a-z]+-\d+$/.test(room.id) || room.id.length > 40) return null
  if (!isOneOf(room.type, ROOM_TYPES)) return null
  if (typeof room.name !== "string") return null
  const name = room.name.trim()
  if (name.length < 1 || name.length > 40) return null
  if (typeof room.area !== "number" || !Number.isFinite(room.area)) return null
  const area = round1(room.area)
  if (area < 1 || area > 300) return null
  const finish = readFinish(room.finish)
  if (!finish) return null
  return { id: room.id, type: room.type, name, area, finish }
}

export interface LeadPayload {
  name: string
  phone: string
  input: CalculatorInput
}

export function parseLead(body: unknown): { ok: true; lead: LeadPayload } | { ok: false; message: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, message: "Некоректні дані форми." }
  }

  const record = body as Record<string, unknown>
  if (typeof record.name !== "string" || !NAME_RE.test(record.name.trim())) {
    return { ok: false, message: "Вкажіть ім’я літерами, від 2 до 60 символів." }
  }

  const phone = typeof record.phone === "string" ? normalizePhone(record.phone) : null
  if (!phone) {
    return { ok: false, message: "Вкажіть коректний номер телефону." }
  }

  if (record.consent !== true) {
    return { ok: false, message: "Потрібна згода на обробку персональних даних." }
  }

  if (!record.input || typeof record.input !== "object") {
    return { ok: false, message: "Немає даних розрахунку." }
  }

  const input = record.input as Record<string, unknown>
  if (!isOneOf(input.wall, WALL_CONDITIONS) || !isOneOf(input.screed, SCREED_CONDITIONS)) {
    return { ok: false, message: "Перевірте стан стін і стяжки." }
  }
  if (!isOneOf(input.heating, HEATING_CHOICES) || !isOneOf(input.ceilingHeight, CEILING_HEIGHTS)) {
    return { ok: false, message: "Перевірте опалення і висоту стелі." }
  }
  if (!Array.isArray(input.rooms) || input.rooms.length < 1 || input.rooms.length > 16) {
    return { ok: false, message: "Перевірте список кімнат." }
  }

  const rooms: RoomInput[] = []
  const seen = new Set<string>()
  for (const item of input.rooms) {
    const room = readRoom(item)
    if (!room || seen.has(room.id)) {
      return { ok: false, message: "Перевірте площі та параметри кімнат." }
    }
    seen.add(room.id)
    rooms.push(room)
  }

  const floorSum = round1(rooms.reduce((sum, room) => sum + room.area, 0))
  if (floorSum < 10 || floorSum > 800) {
    return { ok: false, message: "Сумарна площа кімнат має бути від 10 до 800 м²." }
  }

  return {
    ok: true,
    lead: {
      name: record.name.trim().replace(/\s+/g, " "),
      phone,
      input: {
        wall: input.wall,
        screed: input.screed,
        heating: input.heating,
        ceilingHeight: input.ceilingHeight,
        rooms,
      },
    },
  }
}
