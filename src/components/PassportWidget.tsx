"use client"

import { useMemo, useState } from "react"
import { formatMoney, normalizePhone } from "@/lib/format"

type StepId =
  | "project"
  | "plan"
  | "object"
  | "location"
  | "photos"
  | "references"
  | "scope"
  | "timing"
  | "comment"

type Phase = "quiz" | "teaser" | "phone" | "result"

interface FileItem {
  name: string
  file: File
  url: string
}

interface WidgetState {
  hasProject: boolean | null
  projectFiles: FileItem[]
  hasPlan: boolean
  planFiles: FileItem[]
  noPlan: boolean
  knowsOnlyTotalArea: boolean
  totalAreaM2: string
  kitchenAreaM2: string
  bathroomAreaM2: string
  bathroomCount: string
  roomCount: string
  kitchenLayout: string
  propertyType: string
  conditionType: string
  cityMode: string
  city: string
  currentPhotos: FileItem[]
  noPhotos: boolean
  conditionFallback: string
  hasScreed: boolean | null
  hasPlaster: boolean | null
  referenceImages: FileItem[]
  noReferences: boolean
  finishLevelFallback: string
  scope: string
  startWindow: string
  comment: string
  name: string
  phone: string
}

interface EstimateView {
  min: number
  max: number
  area: number
  insight: string
  priceNote: string
  levelLabel: string
}

interface PassportView extends EstimateView {
  id: string
  pdfUrl: string
  pdfBase64?: string
  mailSent: boolean
  mailMessage: string
}

function pdfHref(data: PassportView): string {
  if (!data.pdfBase64) return data.pdfUrl
  const binary = atob(data.pdfBase64)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index)
  return URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }))
}

const STEPS: StepId[] = [
  "project",
  "plan",
  "object",
  "location",
  "photos",
  "references",
  "scope",
  "timing",
  "comment",
]

const initialState: WidgetState = {
  hasProject: null,
  projectFiles: [],
  hasPlan: false,
  planFiles: [],
  noPlan: false,
  knowsOnlyTotalArea: false,
  totalAreaM2: "",
  kitchenAreaM2: "",
  bathroomAreaM2: "",
  bathroomCount: "1",
  roomCount: "",
  kitchenLayout: "",
  propertyType: "",
  conditionType: "",
  cityMode: "",
  city: "",
  currentPhotos: [],
  noPhotos: false,
  conditionFallback: "",
  hasScreed: null,
  hasPlaster: null,
  referenceImages: [],
  noReferences: false,
  finishLevelFallback: "",
  scope: "",
  startWindow: "",
  comment: "",
  name: "",
  phone: "",
}

function filesOf(list: FileList | null): FileItem[] {
  return Array.from(list || []).map((file) => ({
    name: file.name,
    file,
    url: file.type.startsWith("image/") ? URL.createObjectURL(file) : "",
  }))
}

function names(files: FileItem[]): string[] {
  return files.map((file) => file.name)
}

export function PassportWidget() {
  const [state, setState] = useState<WidgetState>(initialState)
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>("quiz")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [estimate, setEstimate] = useState<EstimateView | null>(null)
  const [passport, setPassport] = useState<PassportView | null>(null)

  const steps = useMemo(
    () => STEPS.filter((step) => !(state.hasProject === true && (step === "plan" || step === "references"))),
    [state.hasProject],
  )
  const step = steps[index]

  function patch(next: Partial<WidgetState>) {
    setState((current) => ({ ...current, ...next }))
    setError("")
  }

  function payload() {
    return {
      name: state.name,
      phone: state.phone,
      hasProject: state.hasProject === true,
      projectFiles: names(state.projectFiles),
      hasPlan: state.hasPlan || state.planFiles.length > 0,
      planFiles: names(state.planFiles),
      knowsOnlyTotalArea: state.knowsOnlyTotalArea,
      totalAreaM2: Number(state.totalAreaM2.replace(",", ".")),
      kitchenAreaM2: state.kitchenAreaM2 ? Number(state.kitchenAreaM2.replace(",", ".")) : null,
      bathroomAreaM2: state.bathroomAreaM2 ? Number(state.bathroomAreaM2.replace(",", ".")) : null,
      bathroomCount: Number(state.bathroomCount) || 1,
      roomCount: Number(state.roomCount) || 0,
      kitchenLayout: state.kitchenLayout,
      propertyType: state.propertyType,
      conditionType: state.conditionType,
      city: state.city || "Луцьк",
      isDistrict: state.cityMode === "district",
      currentPhotos: names(state.currentPhotos),
      conditionFallback: state.conditionFallback,
      hasScreed: state.conditionFallback === "shell" ? state.hasScreed : null,
      hasPlaster: state.conditionFallback === "shell" ? state.hasPlaster : null,
      referenceImages: names(state.referenceImages),
      finishLevelFallback: state.finishLevelFallback,
      scope: state.scope,
      startWindow: state.startWindow,
      comment: state.comment,
    }
  }

  function validate(): string {
    if (step === "project") {
      if (state.hasProject === null) return "Оберіть, чи є проєкт."
      if (state.hasProject && !state.projectFiles.length) return "Завантажте проєкт або оберіть, що його немає."
      if (state.hasProject && !(Number(state.totalAreaM2.replace(",", ".")) > 0)) return "Вкажіть загальну площу."
    }
    if (step === "plan") {
      if (!state.noPlan && !state.planFiles.length) return "Завантажте план або позначте, що плану немає."
      if (!(Number(state.totalAreaM2.replace(",", ".")) > 0)) return "Вкажіть загальну площу."
      if (state.noPlan && !(Number(state.bathroomCount) > 0)) return "Вкажіть кількість санвузлів."
      if (state.noPlan && !state.kitchenLayout) return "Оберіть, кухня окрема чи студія."
      if (state.noPlan && !(Number(state.roomCount) > 0)) return "Вкажіть кількість кімнат."
    }
    if (step === "object" && (!state.propertyType || !state.conditionType)) return "Оберіть тип об’єкта і стан житла."
    if (step === "location") {
      if (!state.cityMode) return "Оберіть локацію."
      if (state.cityMode === "district" && !state.city.trim()) return "Вкажіть населений пункт."
    }
    if (step === "photos") {
      if (!state.noPhotos && !state.currentPhotos.length) return "Додайте фото або позначте, що їх немає."
      if (!state.conditionFallback) return "Оберіть поточний стан приміщення."
      if (state.conditionFallback === "shell" && state.hasScreed === null) return "Оберіть, чи є стяжка."
      if (state.conditionFallback === "shell" && state.hasPlaster === null) return "Оберіть, чи є штукатурка."
    }
    if (step === "references") {
      if (!state.noReferences && !state.referenceImages.length) return "Додайте референси або позначте, що їх немає."
      if (state.noReferences && !state.finishLevelFallback) return "Оберіть рівень оздоблення."
    }
    if (step === "scope" && !state.scope) return "Оберіть склад розрахунку."
    if (step === "timing" && !state.startWindow) return "Оберіть строки."
    return ""
  }

  async function buildEstimate() {
    setBusy(true)
    setError("")
    try {
      const response = await fetch("/api/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload()),
      })
      const data = (await response.json()) as EstimateView & { error?: string }
      if (!response.ok) throw new Error(data.error || "Не вдалося зібрати паспорт.")
      setEstimate(data)
      setPhase("teaser")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не вдалося зібрати паспорт.")
    } finally {
      setBusy(false)
    }
  }

  async function buildPassport() {
    if (!state.name.trim()) {
      setError("Вкажіть ім’я.")
      return
    }
    if (!normalizePhone(state.phone)) {
      setError("Вкажіть телефон.")
      return
    }
    setBusy(true)
    setError("")
    try {
      const form = new FormData()
      form.set("payload", JSON.stringify(payload()))
      for (const item of [...state.projectFiles, ...state.planFiles, ...state.currentPhotos, ...state.referenceImages]) {
        form.append("files", item.file, item.name)
      }
      const response = await fetch("/api/passport", { method: "POST", body: form })
      const data = (await response.json()) as PassportView & { error?: string }
      if (!response.ok) throw new Error(data.error || "Не вдалося зібрати паспорт.")
      setPassport({ ...data, pdfUrl: pdfHref(data) })
      setPhase("result")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не вдалося зібрати паспорт.")
    } finally {
      setBusy(false)
    }
  }

  function goNext() {
    if (phase === "quiz") {
      const message = validate()
      if (message) {
        setError(message)
        return
      }
      if (index < steps.length - 1) {
        setIndex(index + 1)
        return
      }
      void buildEstimate()
      return
    }
    if (phase === "teaser") {
      setPhase("phone")
      setError("")
      return
    }
    if (phase === "phone") void buildPassport()
  }

  function goBack() {
    setError("")
    if (phase === "phone") {
      setPhase("teaser")
      return
    }
    if (phase === "quiz" && index > 0) setIndex(index - 1)
  }

  const titles: Record<StepId, string> = {
    project: "У вас уже є дизайн-проєкт?",
    plan: "Завантажте план приміщення",
    object: "Який у вас об’єкт?",
    location: "Де знаходиться об’єкт?",
    photos: "Завантажте фото, як зараз",
    references: "Завантажте референси, як має стати",
    scope: "Що порахувати?",
    timing: "Коли плануєте ремонт?",
    comment: "Що ще важливо саме вам?",
  }

  return (
    <section className="passport wrap">
      <p className="offer-kicker">Луцьк і Луцький район</p>
      <h1>Паспорт ремонту за вашими матеріалами</h1>
      <p className="lead">Один крок — одне питання. Якщо плану, фото чи референсів немає, розрахунок робіт усе одно збереться.</p>

      <div className="passport-card">
        <header className="passport-head">
          <div>
            <p className="progress">
              {phase === "quiz" ? `${index + 1} / ${steps.length}` : phase === "teaser" ? "тизер" : phase === "phone" ? "контакт" : "готово"}
            </p>
            <h2>
              {phase === "quiz"
                ? titles[step]
                : phase === "teaser"
                  ? "Паспорт уже зібрано"
                  : phase === "phone"
                    ? "Куди надіслати паспорт?"
                    : state.name
                      ? `${state.name}, паспорт відкрито`
                      : "Паспорт відкрито"}
            </h2>
          </div>
        </header>

        {phase === "quiz" ? <QuizStep step={step} state={state} patch={patch} /> : null}

        {phase === "teaser" && estimate ? (
          <div className="passport-teaser">
            <p>
              {state.city || "Луцьк"} · {estimate.area} м²
            </p>
            <p className="passport-sum">
              {formatMoney(estimate.min)} – {formatMoney(estimate.max)}
            </p>
            <p className="lead">{estimate.insight}</p>
            <p className="note">{estimate.priceNote}</p>
            <p className="passport-lock">Закрито: три сценарії бюджету</p>
            <p className="passport-lock">Закрито: розклад суми і зони</p>
            <p className="passport-lock">Закрито: строки, забуті витрати, підготовка до заміру</p>
            <p className="note">Повний паспорт відкривається за ім’я і телефон.</p>
          </div>
        ) : null}

        {phase === "phone" ? (
          <div className="form">
            <label className="field">
              Ім’я
              <input value={state.name} onChange={(event) => patch({ name: event.target.value })} />
            </label>
            <label className="field">
              Телефон
              <input
                inputMode="tel"
                placeholder="+380"
                value={state.phone}
                onChange={(event) => patch({ phone: event.target.value })}
              />
            </label>
            <p className="note">Менеджер побачить цей самий розрахунок.</p>
          </div>
        ) : null}

        {phase === "result" && passport ? (
          <div className="passport-teaser">
            <p>
              {state.city || "Луцьк"} · {passport.area} м²
            </p>
            <p className="passport-sum">
              {formatMoney(passport.min)} – {formatMoney(passport.max)}
            </p>
            <p className="lead">{passport.levelLabel}.</p>
            <p className="note">{passport.priceNote}</p>
            <p className={passport.mailSent ? "note" : "error"}>{passport.mailMessage}</p>
            <p>
              <a className="btn btn-primary" href={passport.pdfUrl} target="_blank" rel="noreferrer">
                Відкрити паспорт PDF
              </a>
            </p>
          </div>
        ) : null}

        {error ? <p className="error">{error}</p> : null}

        {phase !== "result" ? (
          <div className="actions">
            <div className="action-row">
              {phase !== "teaser" && !(phase === "quiz" && index === 0) ? (
                <button type="button" className="btn btn-ghost" onClick={goBack} disabled={busy}>
                  Назад
                </button>
              ) : null}
              <button type="button" className="btn btn-primary" onClick={goNext} disabled={busy}>
                {busy
                  ? "Збираємо…"
                  : phase === "quiz" && index === steps.length - 1
                    ? "Зібрати паспорт"
                    : phase === "teaser"
                      ? "Відкрити повний PDF"
                      : phase === "phone"
                        ? "Отримати PDF"
                        : "Далі"}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}

function Choice({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button type="button" className={active ? "choice is-on" : "choice"} onClick={onClick}>
      {label}
    </button>
  )
}

function FileField({
  label,
  files,
  accept,
  disabled,
  onChange,
}: {
  label: string
  files: FileItem[]
  accept: string
  disabled?: boolean
  onChange: (files: FileItem[]) => void
}) {
  return (
    <label className="passport-upload">
      {label}
      <input
        type="file"
        accept={accept}
        multiple
        disabled={disabled}
        onChange={(event) => onChange(filesOf(event.target.files))}
      />
      {files.length ? (
        <span className="passport-files">
          {files.map((file) =>
            file.url ? <img key={file.name} src={file.url} alt={file.name} /> : <span key={file.name}>{file.name}</span>,
          )}
        </span>
      ) : null}
    </label>
  )
}

function QuizStep({
  step,
  state,
  patch,
}: {
  step: StepId
  state: WidgetState
  patch: (next: Partial<WidgetState>) => void
}) {
  if (step === "project") {
    return (
      <div className="choices">
        <Choice label="Так, проєкт уже є" active={state.hasProject === true} onClick={() => patch({ hasProject: true })} />
        <Choice label="Проєкту немає" active={state.hasProject === false} onClick={() => patch({ hasProject: false, projectFiles: [] })} />
        {state.hasProject ? (
          <>
            <FileField
              label="PDF або фото аркушів проєкту"
              files={state.projectFiles}
              accept=".pdf,image/*"
              onChange={(projectFiles) => patch({ projectFiles })}
            />
            <label className="field">
              Загальна площа, м²
              <input value={state.totalAreaM2} onChange={(event) => patch({ totalAreaM2: event.target.value })} />
            </label>
            <p className="note">Площу з проєкту зчитаємо пізніше. Зараз потрібна цифра для розрахунку.</p>
          </>
        ) : (
          <p className="note">Тоді зберемо паспорт із плану, площі, фото і референсів.</p>
        )}
      </div>
    )
  }

  if (step === "plan") {
    return (
      <div className="passport-stack">
        <FileField
          label="Фото або PDF плану"
          files={state.planFiles}
          accept=".pdf,image/*"
          disabled={state.noPlan}
          onChange={(planFiles) => patch({ planFiles, hasPlan: planFiles.length > 0, noPlan: false })}
        />
        <label className="passport-check">
          <input
            type="checkbox"
            checked={state.noPlan}
            onChange={(event) =>
              patch({
                noPlan: event.target.checked,
                planFiles: event.target.checked ? [] : state.planFiles,
                hasPlan: event.target.checked ? false : state.planFiles.length > 0,
              })
            }
          />
          Плану немає
        </label>
        {state.noPlan ? (
          <>
            <label className="field">
              Загальна площа, м²
              <input value={state.totalAreaM2} onChange={(event) => patch({ totalAreaM2: event.target.value })} />
            </label>
            <p className="note">Кухня</p>
            <div className="choices">
              <Choice
                label="Окрема кухня"
                active={state.kitchenLayout === "separate"}
                onClick={() => patch({ kitchenLayout: "separate" })}
              />
              <Choice
                label="Студія: кухня + вітальня"
                active={state.kitchenLayout === "studio"}
                onClick={() => patch({ kitchenLayout: "studio" })}
              />
            </div>
            <p className="note">Кількість кімнат</p>
            <div className="choices">
              {["1", "2", "3", "4"].map((count) => (
                <Choice
                  key={count}
                  label={count === "4" ? "4 і більше" : count}
                  active={state.roomCount === count}
                  onClick={() => patch({ roomCount: count })}
                />
              ))}
            </div>
            <p className="note">Кількість санвузлів</p>
            <div className="choices">
              {["1", "2", "3"].map((count) => (
                <Choice
                  key={count}
                  label={count}
                  active={state.bathroomCount === count}
                  onClick={() => patch({ bathroomCount: count })}
                />
              ))}
            </div>
          </>
        ) : (
          <>
            <label className="field">
              Загальна площа, м²
              <input value={state.totalAreaM2} onChange={(event) => patch({ totalAreaM2: event.target.value })} />
            </label>
            <p className="note">Якщо плану немає, на цьому ж кроці вкажемо склад кімнат.</p>
          </>
        )}
      </div>
    )
  }

  if (step === "object") {
    return (
      <>
        <div className="choices">
          <Choice label="Квартира" active={state.propertyType === "apartment"} onClick={() => patch({ propertyType: "apartment" })} />
          <Choice label="Будинок" active={state.propertyType === "house"} onClick={() => patch({ propertyType: "house" })} />
        </div>
        <div className="choices">
          <Choice label="Новобудова" active={state.conditionType === "new"} onClick={() => patch({ conditionType: "new" })} />
          <Choice label="Вторинка" active={state.conditionType === "secondary"} onClick={() => patch({ conditionType: "secondary" })} />
        </div>
      </>
    )
  }

  if (step === "location") {
    return (
      <div className="passport-stack">
        <div className="choices">
          <Choice
            label="Луцьк"
            active={state.cityMode === "lutsk"}
            onClick={() => patch({ cityMode: "lutsk", city: "Луцьк" })}
          />
          <Choice
            label="Населений пункт Луцького району"
            active={state.cityMode === "district"}
            onClick={() => patch({ cityMode: "district", city: state.cityMode === "district" ? state.city : "" })}
          />
        </div>
        {state.cityMode === "district" ? (
          <label className="field">
            Місто або село
            <input value={state.city} onChange={(event) => patch({ city: event.target.value })} />
          </label>
        ) : null}
      </div>
    )
  }

  if (step === "photos") {
    return (
      <div className="passport-stack">
        <FileField
          label="3–8 фото: кімнати, санвузол, за бажанням щиток"
          files={state.currentPhotos}
          accept="image/*"
          disabled={state.noPhotos}
          onChange={(currentPhotos) => patch({ currentPhotos, noPhotos: false })}
        />
        <label className="passport-check">
          <input
            type="checkbox"
            checked={state.noPhotos}
            onChange={(event) => patch({ noPhotos: event.target.checked, currentPhotos: event.target.checked ? [] : state.currentPhotos })}
          />
          Фото зараз немає
        </label>
        <p className="note">Поточний стан приміщення</p>
        <div className="choices">
          <Choice label="Чорнова коробка" active={state.conditionFallback === "shell"} onClick={() => patch({ conditionFallback: "shell" })} />
          <Choice
            label="Житловий стан"
            active={state.conditionFallback === "lived"}
            onClick={() => patch({ conditionFallback: "lived", hasScreed: null, hasPlaster: null })}
          />
          <Choice
            label="Потрібен демонтаж"
            active={state.conditionFallback === "demo"}
            onClick={() => patch({ conditionFallback: "demo", hasScreed: null, hasPlaster: null })}
          />
        </div>
        {state.conditionFallback === "shell" ? (
          <>
            <p className="note">Стяжка</p>
            <div className="choices">
              <Choice label="Є стяжка" active={state.hasScreed === true} onClick={() => patch({ hasScreed: true })} />
              <Choice label="Стяжки немає" active={state.hasScreed === false} onClick={() => patch({ hasScreed: false })} />
            </div>
            <p className="note">Штукатурка</p>
            <div className="choices">
              <Choice label="Є штукатурка" active={state.hasPlaster === true} onClick={() => patch({ hasPlaster: true })} />
              <Choice
                label="Штукатурки немає"
                active={state.hasPlaster === false}
                onClick={() => patch({ hasPlaster: false })}
              />
            </div>
          </>
        ) : null}
        {state.noPhotos ? null : <p className="note">Фото допомагають звірити цей стан на замірі.</p>}
      </div>
    )
  }

  if (step === "references") {
    return (
      <div className="passport-stack">
        <FileField
          label="3–12 скрінів або фото інтер’єру"
          files={state.referenceImages}
          accept="image/*"
          disabled={state.noReferences}
          onChange={(referenceImages) => patch({ referenceImages, noReferences: false })}
        />
        <label className="passport-check">
          <input
            type="checkbox"
            checked={state.noReferences}
            onChange={(event) =>
              patch({
                noReferences: event.target.checked,
                referenceImages: event.target.checked ? [] : state.referenceImages,
              })
            }
          />
          Референсів немає
        </label>
        {state.noReferences ? (
          <div className="choices">
            <Choice label="Спокійне оновлення" active={state.finishLevelFallback === "calm"} onClick={() => patch({ finishLevelFallback: "calm" })} />
            <Choice label="Сучасний ремонт" active={state.finishLevelFallback === "modern"} onClick={() => patch({ finishLevelFallback: "modern" })} />
            <Choice label="Складний інтер’єр" active={state.finishLevelFallback === "complex"} onClick={() => patch({ finishLevelFallback: "complex" })} />
          </div>
        ) : (
          <p className="note">Референси задають рівень оздоблення і те, що піднімає бюджет робіт.</p>
        )}
      </div>
    )
  }

  if (step === "scope") {
    return (
      <div className="choices">
        <Choice label="Лише робота" active={state.scope === "works"} onClick={() => patch({ scope: "works" })} />
        <Choice
          label="Робота + матеріали"
          active={state.scope === "works_materials"}
          onClick={() => patch({ scope: "works_materials" })}
        />
        <Choice
          label="Робота + матеріали + меблі"
          active={state.scope === "works_materials_furniture"}
          onClick={() => patch({ scope: "works_materials_furniture" })}
        />
        {state.scope ? (
          <p className="note">
            {state.scope === "works_materials_furniture"
              ? "У суму входять роботи, матеріали і меблі."
              : state.scope === "works_materials"
                ? "У суму входять роботи і матеріали. Меблі рахуємо окремо."
                : "У суму входять лише роботи, без матеріалів і меблів."}
          </p>
        ) : null}
      </div>
    )
  }

  if (step === "timing") {
    return (
      <>
        <div className="choices">
          <Choice label="Найближчі 1–2 місяці" active={state.startWindow === "soon"} onClick={() => patch({ startWindow: "soon" })} />
          <Choice label="Цього року" active={state.startWindow === "year"} onClick={() => patch({ startWindow: "year" })} />
          <Choice label="Поки прицінююсь" active={state.startWindow === "later"} onClick={() => patch({ startWindow: "later" })} />
        </div>
      </>
    )
  }

  return (
    <label className="field">
      Коментар, можна пропустити
      <textarea
        value={state.comment}
        placeholder="Наприклад: тепла підлога, без складної стелі"
        onChange={(event) => patch({ comment: event.target.value })}
      />
    </label>
  )
}
