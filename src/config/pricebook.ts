export type PriceRegion = "lutsk" | "oblast"

export interface RegionRates {
  demoPlaster: number
  demoScreed: number
  demoLaminate: number
  demoTile: number
  demoWallpaper: number
  demoDoor: number
  wasteHaul: number
  primerWall: number
  primerFloor: number
  primerCeiling: number
  plaster: number
  grindWall: number
  puttyStart: number
  puttyFinish: number
  fiberglassWall: number
  paintCeiling: number
  puttyCeilingRough: number
  puttyCeilingFinish: number
  wallpaper: number
  primerWallpaper: number
  decorativePlaster: number
  screed: number
  selfLevel: number
  laminate: number
  laminateUnderlay: number
  vinyl: number
  parquet: number
  skirtingPlastic: number
  skirtingMdf: number
  stretchCeiling: number
  gklCeiling: number
  tileWall: number
  tileFloor: number
  tileLarge: number
  tileGrout: number
  waterproofFloor: number
  waterproofTile: number
  warmFloor: number
  waterPoint: number
  bath: number
  shower: number
  sink: number
  toiletFloor: number
  toiletWall: number
  mixer: number
}

export const priceBooks: Record<PriceRegion, RegionRates> = {
  lutsk: {
    demoPlaster: 200,
    demoScreed: 200,
    demoLaminate: 120,
    demoTile: 200,
    demoWallpaper: 80,
    demoDoor: 600,
    wasteHaul: 4000,
    primerWall: 40,
    primerFloor: 40,
    primerCeiling: 40,
    plaster: 400,
    grindWall: 100,
    puttyStart: 150,
    puttyFinish: 150,
    fiberglassWall: 150,
    paintCeiling: 200,
    puttyCeilingRough: 200,
    puttyCeilingFinish: 200,
    wallpaper: 200,
    primerWallpaper: 40,
    decorativePlaster: 500,
    screed: 400,
    selfLevel: 330,
    laminate: 250,
    laminateUnderlay: 50,
    vinyl: 350,
    parquet: 500,
    skirtingPlastic: 150,
    skirtingMdf: 250,
    stretchCeiling: 600,
    gklCeiling: 600,
    tileWall: 800,
    tileFloor: 800,
    tileLarge: 1000,
    tileGrout: 150,
    waterproofFloor: 160,
    waterproofTile: 200,
    warmFloor: 400,
    waterPoint: 750,
    bath: 5500,
    shower: 6000,
    sink: 1700,
    toiletFloor: 1500,
    toiletWall: 2200,
    mixer: 1000,
  },
  oblast: {
    demoPlaster: 250,
    demoScreed: 250,
    demoLaminate: 150,
    demoTile: 250,
    demoWallpaper: 100,
    demoDoor: 750,
    wasteHaul: 4800,
    primerWall: 45,
    primerFloor: 45,
    primerCeiling: 50,
    plaster: 480,
    grindWall: 120,
    puttyStart: 180,
    puttyFinish: 180,
    fiberglassWall: 180,
    paintCeiling: 240,
    puttyCeilingRough: 240,
    puttyCeilingFinish: 240,
    wallpaper: 240,
    primerWallpaper: 45,
    decorativePlaster: 600,
    screed: 480,
    selfLevel: 400,
    laminate: 300,
    laminateUnderlay: 60,
    vinyl: 420,
    parquet: 600,
    skirtingPlastic: 180,
    skirtingMdf: 300,
    stretchCeiling: 720,
    gklCeiling: 720,
    tileWall: 960,
    tileFloor: 960,
    tileLarge: 1200,
    tileGrout: 180,
    waterproofFloor: 200,
    waterproofTile: 240,
    warmFloor: 480,
    waterPoint: 900,
    bath: 6600,
    shower: 7200,
    sink: 2050,
    toiletFloor: 1800,
    toiletWall: 2640,
    mixer: 1200,
  },
}

export function regionOf(isDistrict: boolean): PriceRegion {
  return isDistrict ? "oblast" : "lutsk"
}

export function ratesOf(isDistrict: boolean): RegionRates {
  return priceBooks[regionOf(isDistrict)]
}
