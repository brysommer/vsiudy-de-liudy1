import { prices } from "@/config/prices"

/**
 * Роботи рахуються з прайсу компанії 2026:
 * Луцьк — окремий прайс, Луцький район — прайс Волинської області.
 * У прайсі немає ставок на монтаж електрики і фарбування стін,
 * тому ці роботи в суму не входять і уточнюються після заміру.
 * Матеріали і меблі в прайсі робіт не вказані.
 */

export const worksPriceNote =
  "Роботи пораховані за прайсом компанії 2026. Для Луцька діють міські ставки, для Луцького району — ставки Волинської області. Матеріали в суму не входять. Монтаж електрики і фарбування стін у прайсі не вказані, їх уточнюємо після заміру."

export const materialsPriceNote =
  "Роботи пораховані за прайсом компанії 2026. Матеріали додані орієнтовно, бо в прайсі робіт їх немає. Меблі в суму не входять. Монтаж електрики і фарбування стін уточнюємо після заміру."

export const furniturePriceNote =
  "Роботи пораховані за прайсом компанії 2026. Матеріали і меблі додані орієнтовно, бо в прайсі робіт їх немає. Монтаж електрики і фарбування стін уточнюємо після заміру."

/** Частки з тимчасового прайсу прототипу: роботи 46%, матеріали 54%. Матеріали в прайсі робіт немає. */
export const budgetShares = {
  works: 0.46,
  materials: 0.54,
} as const

export const furniturePlaceholders = {
  calm: { kitchenMin: 70000, kitchenMax: 100000, roomMin: 25000, roomMax: 40000 },
  modern: { kitchenMin: 95000, kitchenMax: 140000, roomMin: 35000, roomMax: 55000 },
  complex: { kitchenMin: 140000, kitchenMax: 200000, roomMin: 50000, roomMax: 80000 },
} as const

export const worksRange = {
  secondaryMinFactor: 1.06,
  secondaryMaxFactor: 1.08,
  houseMinFactor: 1.04,
  houseMaxFactor: 1.05,
  districtLogisticsMin: 8000,
  districtLogisticsMax: 18000,
  onlyTotalMinFactor: 0.97,
  onlyTotalMaxFactor: 1.06,
  noVisualMinFactor: 0.98,
  noVisualMaxFactor: 1.04,
} as const

export const derivedWorksPerM2 = {
  calm: { min: 3294, max: 6312 },
  modern: { min: 3556, max: 6574 },
  complex: { min: 5601, max: 8619 },
} as const

export const extraBathroomWorks = {
  calm: 46500,
  modern: 56200,
  complex: 60900,
} as const

export const finishLabels = {
  calm: "Спокійне оновлення",
  modern: "Сучасний ремонт",
  complex: "Складний інтер’єр",
} as const

export type FinishLevel = keyof typeof finishLabels

export const finishPackages = {
  calm: {
    ceiling: "stretch",
    walls: "paint",
    floor: "laminate",
    livingLighting: "chandelier",
    otherLighting: "spots",
    skirting: "mdf",
    doors: "standard",
    tile: "md",
    bath: "bath",
    toilet: "standard",
  },
  modern: {
    ceiling: "stretch",
    walls: "paint",
    floor: "vinyl",
    livingLighting: "spots",
    otherLighting: "spots",
    skirting: "aluminum",
    doors: "standard",
    tile: "lg",
    bath: "shower",
    toilet: "standard",
  },
  complex: {
    ceiling: "suspended",
    walls: "decorative_plaster",
    floor: "parquet",
    livingLighting: "tracks",
    otherLighting: "tracks",
    skirting: "hidden",
    doors: "hidden",
    tile: "lg",
    bath: "shower",
    toilet: "wall_hung",
  },
} as const

export const workUnitPrices = prices
