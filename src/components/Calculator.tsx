"use client"

import { useEffect, useMemo, useState, type FormEvent } from "react"
import { quantityRules } from "@/config/prices"
import { RoomScene } from "@/components/RoomScene"
import { calculate } from "@/lib/calculate"
import { formatArea, formatMoney, formatQty, normalizePhone, parseArea, round1, unitLabel } from "@/lib/format"
import {
  bathLabel,
  ceilingHeightLabel,
  ceilingLabel,
  doorLabel,
  floorLabel,
  heatingLabel,
  kitchenTypeLabel,
  lightingLabel,
  screedConditionLabel,
  skirtingLabel,
  tileSizeLabel,
  toiletLabel,
  wallColorHex,
  wallColorLabel,
  wallConditionLabel,
  wallFinishLabel,
} from "@/lib/labels"
import { initialComposition, relayout, type Composition, type RoomDraft } from "@/lib/rooms"
import type {
  BathType,
  CalculatorInput,
  CeilingFinish,
  CeilingHeight,
  DoorKind,
  Estimate,
  FloorFinish,
  HeatingChoice,
  LightingKind,
  RoomFinish,
  ScreedCondition,
  SkirtingKind,
  TileSize,
  ToiletType,
  WallCondition,
  WallFinish,
} from "@/lib/types"
import {
  BATH_TYPES,
  CEILING_HEIGHTS,
  CEILINGS,
  DOORS,
  FLOORS,
  HEATING_CHOICES,
  KITCHEN_TYPES,
  LIGHTING,
  SCREED_CONDITIONS,
  SKIRTINGS,
  TILE_SIZES,
  TOILET_TYPES,
  WALL_COLORS,
  WALL_CONDITIONS,
  WALL_FINISHES,
} from "@/lib/types"

const NAME_RE = /^[A-Za-zА-Яа-яІіЇїЄєҐґ'’ʼ\-\s]{2,60}$/

const startSteps = [
  "Оберіть стан стін, стяжки й опалення",
  "Вкажіть кімнати та варіанти оздоблення",
  "Отримайте попередній кошторис і залиште контакти",
]

function optionsOf<T extends string>(values: readonly T[], labels: Record<T, string>) {
  return values.map((value) => ({ value, label: labels[value] }))
}

function Choice<T extends string>({
  label,
  hint,
  value,
  options,
  onChange,
}: {
  label: string
  hint?: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <fieldset className="block">
      <legend>{label}</legend>
      {hint ? <p className="note">{hint}</p> : null}
      <div className="choices">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className={option.value === value ? "choice is-on" : "choice"}
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}) {
  return (
    <div className="stepper">
      <span>{label}</span>
      <div className="stepper-controls">
        <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`Менше: ${label}`}>
          −
        </button>
        <b>{value}</b>
        <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`Більше: ${label}`}>
          +
        </button>
      </div>
    </div>
  )
}

function EstimateTable({ estimate }: { estimate: Estimate }) {
  let previous = ""
  return (
    <div>
      {estimate.items.map((item) => {
        const showGroup = item.group !== previous
        previous = item.group
        return (
          <div key={item.id}>
            {showGroup ? <h3 className="group-title">{item.group}</h3> : null}
            <div className="line">
              <p>
                <strong>{item.title}</strong>
                <span className="qty">
                  {formatQty(item.quantity)} {unitLabel(item.unit)} × {formatMoney(item.unitPrice)}
                </span>
              </p>
              <b>{formatMoney(item.total)}</b>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function Calculator() {
  const [stepId, setStepId] = useState("start")
  const [unlocked, setUnlocked] = useState<string[]>(["start"])
  const [wall, setWall] = useState<WallCondition>("plastered")
  const [screed, setScreed] = useState<ScreedCondition>("ready")
  const [heating, setHeating] = useState<HeatingChoice>("keep")
  const [ceilingHeight, setCeilingHeight] = useState<CeilingHeight>("up_to_3")
  const [composition, setComposition] = useState<Composition>(initialComposition)
  const [totalRaw, setTotalRaw] = useState("")
  const [rooms, setRooms] = useState<RoomDraft[]>(() => relayout([], initialComposition, null))
  const [roomsError, setRoomsError] = useState("")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [consent, setConsent] = useState(false)
  const [hp, setHp] = useState("")
  const [formError, setFormError] = useState("")
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const parsedTotal = parseArea(totalRaw)
  const acceptedTotal = parsedTotal !== null && parsedTotal >= 10 && parsedTotal <= 500 ? parsedTotal : null

  const steps = useMemo(
    () => [
      { id: "start", label: "Початок" },
      { id: "condition", label: "Стан" },
      { id: "rooms", label: "Кімнати" },
      ...rooms.map((room) => ({ id: room.id, label: room.name })),
      { id: "result", label: "Кошторис" },
    ],
    [rooms],
  )

  const input = useMemo<CalculatorInput>(
    () => ({
      wall,
      screed,
      heating,
      ceilingHeight,
      rooms: rooms.flatMap((room) => {
        const area = parseArea(room.areaRaw)
        if (area === null || area < 1) return []
        return [{ id: room.id, type: room.type, name: room.name, area, finish: room.finish }]
      }),
    }),
    [wall, screed, heating, ceilingHeight, rooms],
  )

  const estimate = useMemo(() => calculate(input), [input])
  const stepIndex = Math.max(0, steps.findIndex((step) => step.id === stepId))
  const sumAreas = round1(rooms.reduce((sum, room) => sum + (parseArea(room.areaRaw) ?? 0), 0))
  const showRunning = stepId !== "start" && stepId !== "result" && estimate.total > 0

  useEffect(() => {
    document.getElementById(`step-${stepId}`)?.scrollIntoView({ inline: "center", block: "nearest" })
  }, [stepId])

  useEffect(() => {
    if (!steps.some((step) => step.id === stepId)) setStepId("rooms")
  }, [steps, stepId])

  function lockStructure() {
    setUnlocked((prev) => prev.filter((id) => id === "start" || id === "condition" || id === "rooms"))
  }

  function updateComposition(next: Composition) {
    setComposition(next)
    setRoomsError("")
    lockStructure()
    setRooms((prev) => relayout(prev, next, acceptedTotal))
  }

  function onTotalChange(raw: string) {
    setTotalRaw(raw)
    setRoomsError("")
    const nextTotal = parseArea(raw)
    const accepted = nextTotal !== null && nextTotal >= 10 && nextTotal <= 500 ? nextTotal : null
    if (accepted === null) return
    lockStructure()
    setRooms((prev) => relayout(prev, composition, accepted))
  }

  function onRoomArea(id: string, raw: string) {
    setRoomsError("")
    setRooms((prev) => prev.map((room) => (room.id === id ? { ...room, areaRaw: raw } : room)))
  }

  function patchFinish(id: string, patch: Partial<RoomFinish>) {
    setRooms((prev) =>
      prev.map((room) => (room.id === id ? { ...room, finish: { ...room.finish, ...patch } } : room)),
    )
  }

  function validateRooms() {
    if (acceptedTotal === null) {
      setRoomsError("Вкажіть загальну площу від 10 до 500 м²")
      return false
    }
    const invalid = rooms.some((room) => {
      const area = parseArea(room.areaRaw)
      return area === null || area < 1 || area > 300
    })
    if (invalid) {
      setRoomsError("Площа кожної кімнати має бути від 1 до 300 м²")
      return false
    }
    setRoomsError("")
    return true
  }

  function goNext() {
    if (stepId === "rooms" && !validateRooms()) return
    const dest = steps[stepIndex + 1]
    if (!dest) return
    setUnlocked((prev) => (prev.includes(dest.id) ? prev : [...prev, dest.id]))
    setStepId(dest.id)
  }

  function goBack() {
    if (stepIndex > 0) setStepId(steps[stepIndex - 1].id)
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError("")
    if (!NAME_RE.test(name.trim())) {
      setFormError("Вкажіть ім’я літерами, від 2 до 60 символів.")
      return
    }
    if (!normalizePhone(phone)) {
      setFormError("Вкажіть коректний номер телефону.")
      return
    }
    if (!consent) {
      setFormError("Потрібна згода на обробку персональних даних.")
      return
    }

    setSending(true)
    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, consent, company: hp, input }),
      })
      const data = (await response.json().catch(() => null)) as { message?: string } | null
      if (!response.ok) {
        setFormError(data?.message || "Не вдалося надіслати лист. Спробуйте ще раз або зателефонуйте нам.")
        return
      }
      setSent(true)
    } catch {
      setFormError("Немає зв’язку з сервером. Спробуйте ще раз.")
    } finally {
      setSending(false)
    }
  }

  const currentRoom = rooms.find((room) => room.id === stepId)
  const heightMeters = String(quantityRules.heightM[ceilingHeight]).replace(".", ",")

  let body = null
  if (stepId === "start") {
    body = (
      <>
        <h2>Розрахунок вартості ремонту під ключ</h2>
        <p className="lead">
          Орієнтовна вартість робіт у Луцьку та Луцькому районі за кілька хвилин. Матеріали в суму не входять.
        </p>
        <ol className="hero-steps">
          {startSteps.map((text, index) => (
            <li key={text} className="hero-step">
              <span className="hero-num">{index + 1}</span>
              <span>{text}</span>
            </li>
          ))}
        </ol>
      </>
    )
  } else if (stepId === "condition") {
    body = (
      <>
        <h2>Стан приміщення</h2>
        <p className="lead">Від цього залежить, чи ввійдуть у кошторис демонтаж, нова штукатурка або стяжка.</p>
        <RoomScene mode="condition" wall={wall} screed={screed} heating={heating} />
        <Choice
          label="Стан стін"
          value={wall}
          options={optionsOf(WALL_CONDITIONS, wallConditionLabel)}
          onChange={setWall}
        />
        <Choice
          label="Стан стяжки"
          value={screed}
          options={optionsOf(SCREED_CONDITIONS, screedConditionLabel)}
          onChange={setScreed}
        />
        <Choice
          label="Опалення"
          hint="Тепла підлога рахується по площі всіх кімнат."
          value={heating}
          options={optionsOf(HEATING_CHOICES, heatingLabel)}
          onChange={setHeating}
        />
      </>
    )
  } else if (stepId === "rooms") {
    body = (
      <>
        <h2>Площа та кімнати</h2>
        <p className="lead">
          Площу поділено автоматично. Можна виправити кожну кімнату. Якщо зміните загальну площу або кількість
          кімнат, поділ виконається наново.
        </p>
        <label className="field block">
          <span>Загальна площа, м²</span>
          <input
            inputMode="decimal"
            value={totalRaw}
            placeholder="Наприклад, 54"
            aria-invalid={Boolean(roomsError) && acceptedTotal === null}
            onChange={(event) => onTotalChange(event.target.value)}
          />
        </label>
        <Choice
          label="Висота стелі"
          value={ceilingHeight}
          options={optionsOf(CEILING_HEIGHTS, ceilingHeightLabel)}
          onChange={setCeilingHeight}
        />
        <Choice
          label="Тип кухні"
          value={composition.kitchenType}
          options={optionsOf(KITCHEN_TYPES, kitchenTypeLabel)}
          onChange={(kitchenType) => updateComposition({ ...composition, kitchenType })}
        />
        <div className="steppers block">
          <Stepper
            label="Кімнати"
            value={composition.roomCount}
            min={1}
            max={6}
            onChange={(roomCount) => updateComposition({ ...composition, roomCount })}
          />
          <Stepper
            label="Коридори"
            value={composition.corridorCount}
            min={0}
            max={3}
            onChange={(corridorCount) => updateComposition({ ...composition, corridorCount })}
          />
          <Stepper
            label="Санвузли"
            value={composition.bathroomCount}
            min={1}
            max={3}
            onChange={(bathroomCount) => updateComposition({ ...composition, bathroomCount })}
          />
        </div>
        {acceptedTotal !== null ? (
          <div className="block">
            <div className="areas-head">
              <h2>Площа кімнат</h2>
              <button type="button" className="text-btn" onClick={() => setRooms((prev) => relayout(prev, composition, acceptedTotal))}>
                Розподілити знову
              </button>
            </div>
            <div className="areas">
              {rooms.map((room) => (
                <label key={room.id} className="field">
                  <span>{room.name}</span>
                  <span className="suffix">
                    <input
                      inputMode="decimal"
                      value={room.areaRaw}
                      aria-label={`Площа: ${room.name}`}
                      onChange={(event) => onRoomArea(room.id, event.target.value)}
                      onBlur={() => {
                        const parsed = parseArea(room.areaRaw)
                        if (parsed === null) return
                        const formatted = formatArea(parsed)
                        if (formatted !== room.areaRaw) onRoomArea(room.id, formatted)
                      }}
                    />
                    <em>м²</em>
                  </span>
                </label>
              ))}
            </div>
            <p className="note">Разом по кімнатах: {formatQty(sumAreas)} м²</p>
            {Math.abs(sumAreas - acceptedTotal) > 0.15 ? (
              <p className="note">
                Сума площ кімнат — {formatQty(sumAreas)} м², загальна площа — {formatQty(acceptedTotal)} м². У кошторис
                підуть площі кімнат.
              </p>
            ) : null}
          </div>
        ) : null}
        {roomsError ? (
          <p className="error" role="alert">
            {roomsError}
          </p>
        ) : null}
      </>
    )
  } else if (currentRoom) {
    const area = parseArea(currentRoom.areaRaw)
    body = (
      <RoomFields
        room={currentRoom}
        areaLabel={area !== null ? `${formatQty(area)} м²` : ""}
        onFinish={(patch) => patchFinish(currentRoom.id, patch)}
      />
    )
  } else if (stepId === "result") {
    body = (
      <>
        <h2>Попередній кошторис</h2>
        <p className="lead">Лише роботи, без матеріалів. Сума орієнтовна і може змінитися після замірів на об’єкті.</p>
        <div className="total">
          <span>Орієнтовна вартість робіт</span>
          <strong id="estimate-total">{formatMoney(estimate.total)}</strong>
        </div>
        <dl className="summary">
          <div>
            <dt>Стіни</dt>
            <dd>{wallConditionLabel[wall]}</dd>
          </div>
          <div>
            <dt>Стяжка</dt>
            <dd>{screedConditionLabel[screed]}</dd>
          </div>
          <div>
            <dt>Опалення</dt>
            <dd>{heatingLabel[heating]}</dd>
          </div>
          <div>
            <dt>Висота стелі</dt>
            <dd>
              {ceilingHeightLabel[ceilingHeight]} · {heightMeters} м
            </dd>
          </div>
          <div>
            <dt>Площа підлоги</dt>
            <dd>{formatQty(estimate.floorArea)} м²</dd>
          </div>
          <div>
            <dt>Площа стін</dt>
            <dd>{formatQty(estimate.wallArea)} м²</dd>
          </div>
        </dl>
        <EstimateTable estimate={estimate} />
        <p className="note">
          Площа стін наближена: периметр кімнати ≈ 4×√площа, далі × висота стелі. Світильники закладені орієнтовно за
          площею. Точки води: 3 на кухню і 5 на санвузол.
        </p>
        {sent ? (
          <p className="success" role="status">
            Заявку надіслано. Зателефонуємо, щоб узгодити деталі кошторису.
          </p>
        ) : (
          <form className="form" onSubmit={onSubmit} noValidate>
            <div className="form two">
              <label className="field">
                <span>Ім’я</span>
                <input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
              </label>
              <label className="field">
                <span>Телефон</span>
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="+38 (0__) ___ __ __"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                />
              </label>
            </div>
            <label className="check">
              <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
              <span>Погоджуюсь на обробку персональних даних для зв’язку щодо цього розрахунку.</span>
            </label>
            <div className="hp" aria-hidden="true">
              <label>
                Компанія
                <input tabIndex={-1} autoComplete="off" value={hp} onChange={(event) => setHp(event.target.value)} />
              </label>
            </div>
            {formError ? (
              <p className="error" role="alert">
                {formError}
              </p>
            ) : null}
            <button className="btn btn-primary" type="submit" disabled={sending}>
              {sending ? "Надсилаємо..." : "Надіслати заявку"}
            </button>
          </form>
        )}
      </>
    )
  }

  return (
    <div className="wrap reveal" id="rozrakhunok">
      <p className="progress">
        Крок {stepIndex + 1} з {steps.length}
      </p>
      <nav className="nav" aria-label="Кроки розрахунку">
        {steps.map((step) => {
          const open = unlocked.includes(step.id)
          const active = step.id === stepId
          return (
            <button
              key={step.id}
              id={`step-${step.id}`}
              type="button"
              className={active ? "is-active" : undefined}
              aria-current={active ? "step" : undefined}
              disabled={!open}
              onClick={() => open && setStepId(step.id)}
            >
              {step.label}
            </button>
          )
        })}
      </nav>
      <div className="panel">
        {body}
        {stepId !== "result" ? (
          <div className={stepId === "start" ? "actions is-start" : "actions is-sticky"}>
            {showRunning ? (
              <p className="running">
                Орієнтовно <strong>{formatMoney(estimate.total)}</strong>
              </p>
            ) : null}
            <div className="action-row">
              {stepId !== "start" ? (
                <button type="button" className="btn btn-ghost" onClick={goBack}>
                  Назад
                </button>
              ) : null}
              <button type="button" className="btn btn-primary" onClick={goNext}>
                {stepId === "start" ? "Почати розрахунок" : "Далі"}
              </button>
            </div>
          </div>
        ) : (
          <div className="actions">
            <button type="button" className="btn btn-ghost" onClick={goBack}>
              Назад
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function RoomFields({
  room,
  areaLabel,
  onFinish,
}: {
  room: RoomDraft
  areaLabel: string
  onFinish: (patch: Partial<RoomFinish>) => void
}) {
  return (
    <>
      <h2>{room.name}</h2>
      {areaLabel ? <p className="lead">{areaLabel}</p> : null}
      {room.type !== "bathroom" ? (
        <RoomScene
          mode="finish"
          kind={room.type}
          ceiling={room.finish.ceiling}
          walls={room.finish.walls}
          wallColor={room.finish.wallColor ?? "warm_gray"}
          floor={room.finish.floor}
        />
      ) : null}
      <Choice
        label="Стеля"
        value={room.finish.ceiling}
        options={optionsOf(CEILINGS, ceilingLabel)}
        onChange={(ceiling: CeilingFinish) => onFinish({ ceiling })}
      />
      {room.type === "bathroom" ? (
        <>
          <Choice
            label="Плитка на стіни"
            value={room.finish.tileWall}
            options={optionsOf(TILE_SIZES, tileSizeLabel)}
            onChange={(tileWall: TileSize) => onFinish({ tileWall })}
          />
          <Choice
            label="Плитка на підлогу"
            value={room.finish.tileFloor}
            options={optionsOf(TILE_SIZES, tileSizeLabel)}
            onChange={(tileFloor: TileSize) => onFinish({ tileFloor })}
          />
        </>
      ) : (
        <>
          <Choice
            label="Стіни"
            value={room.finish.walls}
            options={optionsOf(WALL_FINISHES, wallFinishLabel)}
            onChange={(walls: WallFinish) => onFinish({ walls })}
          />
          {room.finish.walls === "paint" ? (
            <fieldset className="block">
              <legend>Колір стін</legend>
              <div className="swatches">
                {WALL_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={(room.finish.wallColor ?? "warm_gray") === color ? "swatch is-on" : "swatch"}
                    style={{ background: wallColorHex[color] }}
                    aria-label={wallColorLabel[color]}
                    aria-pressed={(room.finish.wallColor ?? "warm_gray") === color}
                    onClick={() => onFinish({ wallColor: color })}
                  />
                ))}
              </div>
            </fieldset>
          ) : null}
          <Choice
            label="Підлога"
            value={room.finish.floor}
            options={optionsOf(FLOORS, floorLabel)}
            onChange={(floor: FloorFinish) => onFinish({ floor })}
          />
          <Choice
            label="Плінтус"
            value={room.finish.skirting}
            options={optionsOf(SKIRTINGS, skirtingLabel)}
            onChange={(skirting: SkirtingKind) => onFinish({ skirting })}
          />
        </>
      )}
      <Choice
        label="Освітлення"
        value={room.finish.lighting}
        options={optionsOf(LIGHTING, lightingLabel)}
        onChange={(lighting: LightingKind) => onFinish({ lighting })}
      />
      <Choice
        label="Двері"
        value={room.finish.doors}
        options={optionsOf(DOORS, doorLabel)}
        onChange={(doors: DoorKind) => onFinish({ doors })}
      />
      {room.type === "bathroom" ? (
        <>
          <Choice
            label="Ванна або душ"
            value={room.finish.bath}
            options={optionsOf(BATH_TYPES, bathLabel)}
            onChange={(bath: BathType) => onFinish({ bath })}
          />
          <Choice
            label="Унітаз"
            value={room.finish.toilet}
            options={optionsOf(TOILET_TYPES, toiletLabel)}
            onChange={(toilet: ToiletType) => onFinish({ toilet })}
          />
        </>
      ) : null}
    </>
  )
}
