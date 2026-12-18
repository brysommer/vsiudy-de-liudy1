import viewCathedral from "@/lib/panorama/700x1000-825266219-1446830497509599-1646886682806707030-N__6aba9670253c4.webp"
import viewSquare from "@/lib/panorama/700x1000-825266622-1446830437509605-7562632053758778962-N__6aba967290782.webp"
import bareRoom from "@/lib/rooms/condition/Gemini_Generated_Image_ozr63eozr63eozr6.jpeg"
import crackedScreed from "@/lib/rooms/condition/Gemini_Generated_Image_giqlr7giqlr7giql.jpeg"
import demolitionRoom from "@/lib/rooms/condition/Gemini_Generated_Image_ykcypaykcypaykcy.jpeg"
import plasteredRoom from "@/lib/rooms/condition/Gemini_Generated_Image_6bt91y6bt91y6bt9.jpeg"
import readyScreed from "@/lib/rooms/condition/Gemini_Generated_Image_nrye2dnrye2dnrye.png"
import warmFloorRoom from "@/lib/rooms/condition/50976baf-0d70-46e6-851a-83eb68f84801.webp"
import {
  ceilingLabel,
  floorLabel,
  heatingLabel,
  screedConditionLabel,
  wallColorHex,
  wallColorLabel,
  wallConditionLabel,
  wallFinishLabel,
} from "@/lib/labels"
import type {
  CeilingFinish,
  FloorFinish,
  HeatingChoice,
  ScreedCondition,
  WallColor,
  WallCondition,
  WallFinish,
} from "@/lib/types"

type SceneProps =
  | { mode: "condition"; wall: WallCondition; screed: ScreedCondition; heating: HeatingChoice }
  | {
      mode: "finish"
      kind: "kitchen" | "room" | "corridor"
      ceiling: CeilingFinish
      walls: WallFinish
      wallColor: WallColor
      floor: FloorFinish
    }

function shade(hex: string, amount: number): string {
  const value = Number.parseInt(hex.slice(1), 16)
  const mix = (channel: number) => Math.round(channel * (1 - amount))
  const red = mix((value >> 16) & 255)
  const green = mix((value >> 8) & 255)
  const blue = mix(value & 255)
  return `#${[red, green, blue].map((channel) => channel.toString(16).padStart(2, "0")).join("")}`
}

function captionOf(props: SceneProps): string {
  if (props.mode === "condition") {
    const parts = [wallConditionLabel[props.wall], screedConditionLabel[props.screed].toLowerCase()]
    if (props.heating === "warm_floor") parts.push(heatingLabel.warm_floor.toLowerCase())
    return parts.join(" · ")
  }
  const walls =
    props.walls === "paint"
      ? `${wallFinishLabel.paint.toLowerCase()}, ${wallColorLabel[props.wallColor].toLowerCase()}`
      : wallFinishLabel[props.walls].toLowerCase()
  return `${ceilingLabel[props.ceiling]} · ${walls} · ${floorLabel[props.floor].toLowerCase()}`
}

function conditionBase(wall: WallCondition) {
  if (wall === "demolition") return demolitionRoom
  if (wall === "bare") return bareRoom
  return readyScreed
}

function conditionFloor(screed: ScreedCondition, heating: HeatingChoice) {
  if (heating === "warm_floor") return warmFloorRoom
  if (screed === "demolition") return crackedScreed
  if (screed === "pour") return plasteredRoom
  return null
}

function WindowPanes() {
  return (
    <>
      <span className="pane pane-cathedral">
        <img src={viewCathedral.src} alt="" />
      </span>
      <span className="pane pane-square">
        <img src={viewSquare.src} alt="" />
      </span>
    </>
  )
}

function wallPaint(props: SceneProps): string {
  if (props.mode === "condition") {
    if (props.wall === "bare") return "#c4bfb6"
    if (props.wall === "demolition") return "#d9d2c6"
    return "#e7e2da"
  }
  if (props.walls === "wallpaper") return "#efe6d8"
  if (props.walls === "decorative_plaster") return "#e4d9c8"
  return wallColorHex[props.wallColor]
}

export function RoomScene(props: SceneProps) {
  const caption = captionOf(props)

  if (props.mode === "condition") {
    const floor = conditionFloor(props.screed, props.heating)

    return (
      <figure className="scene">
        <div className="room-shot" aria-hidden="true">
          <img className="room-shot-base" src={conditionBase(props.wall).src} alt="" />
          {floor ? (
            <div className="room-shot-floor">
              <img src={floor.src} alt="" />
            </div>
          ) : null}
          <div
            className={props.wall === "plastered" ? "room-shot-view is-flush" : "room-shot-view"}
            style={{ ["--window-mask" as string]: `url("${readyScreed.src}")` }}
          >
            <img className="room-shot-city" src={viewCathedral.src} alt="" />
          </div>
        </div>
        <figcaption>{caption}</figcaption>
      </figure>
    )
  }

  const corridor = props.kind === "corridor"
  const paint = wallPaint(props)

  return (
    <figure className="scene">
      <div
        className={corridor ? "viz is-narrow" : "viz"}
        data-ceiling={props.ceiling}
        data-floor={props.floor}
        data-shell={props.walls}
        style={{ ["--wall" as string]: paint, ["--side" as string]: shade(paint, 0.16) }}
        aria-hidden="true"
      >
        <div className="shell ceiling">
          <span className="beam beam-a" />
          <span className="beam beam-b" />
        </div>
        <div className="shell left">
          {corridor ? null : (
            <div className="glazing">
              <WindowPanes />
              <span className="mullion mullion-v" />
              <span className="mullion mullion-h" />
            </div>
          )}
        </div>
        <div className="shell back">
          {corridor ? <span className="door" /> : null}
          {props.kind === "kitchen" ? <span className="cabinets" /> : null}
        </div>
        <div className="shell right" />
        <div className="shell floor">
          {props.kind === "room" ? <span className="sofa" /> : null}
        </div>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}
