import type {
  CeilingFinish,
  CeilingHeight,
  DoorKind,
  FloorFinish,
  LightingKind,
  SkirtingKind,
  TileSize,
  WallFinish,
} from "@/lib/types"

/**
 * Заглушки для кошторису «Всюди, де люди».
 * Усі числа — гривні тільки за роботу, без матеріалів.
 * Замініть на прайс клієнта. Назви опцій — у src/lib/labels.ts.
 */

export const prices = {
  demolitionPlaster: 300,
  newPlaster: 450,
  demolitionScreed: 200,
  newScreed: 500,
  warmFloor: 900,
  ceiling: {
    suspended: 850,
    stretch: 500,
    loft: 700,
  } satisfies Record<CeilingFinish, number>,
  walls: {
    paint: 280,
    decorative_plaster: 650,
    wallpaper: 350,
  } satisfies Record<WallFinish, number>,
  floor: {
    vinyl: 400,
    laminate: 350,
    parquet: 600,
    tile: 800,
  } satisfies Record<FloorFinish, number>,
  bathroomTile: {
    sm: 700,
    md: 900,
    lg: 1200,
  } satisfies Record<TileSize, number>,
  lighting: {
    spots: 150,
    surface: 250,
    tracks: 400,
    chandelier: 900,
  } satisfies Record<LightingKind, number>,
  skirting: {
    aluminum: 200,
    mdf: 150,
    hidden: 400,
  } satisfies Record<SkirtingKind, number>,
  doors: {
    standard: 2000,
    hidden: 3500,
  } satisfies Record<Exclude<DoorKind, "none">, number>,
  electricalRough: 350,
  electricalFinish: 250,
  waterPoint: 1500,
  bath: 4000,
  shower: 5000,
  toiletStandard: 1000,
  toiletWallHung: 2500,
}

/** Одиниці: стеля, стіни, підлога, штукатурка, стяжка, електрика — грн/м².
 *  Плінтус і треки — грн/м.п. Двері, світильники (крім треків), сантехніка — грн/шт. */

export const quantityRules = {
  heightM: {
    up_to_3: 2.7,
    from_3: 3.1,
  } satisfies Record<CeilingHeight, number>,
  waterPoints: {
    kitchen: 3,
    bathroom: 5,
  },
  /** Один точковий світильник на стільки м², але не менше spotsMin. */
  spotsEveryM2: 3,
  spotsMin: 4,
  surfaceEveryM2: 12,
  surfaceMin: 1,
  /** Частка периметра кімнати, яку займають треки. */
  tracksShareOfPerimeter: 0.5,
  tracksMinLm: 2,
}
