import { readFileSync } from "fs"
import path from "path"
import { brand } from "@/config/brand"
import { finishPackages, type FinishLevel } from "@/config/works-rates"
import { formatArea, formatMoney, formatPhone } from "@/lib/format"
import type { PassportEstimate, PassportLead } from "@/lib/passport-types"
import type { WallFinish } from "@/lib/types"

const TOTAL_PAGES = 9

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function money(value: number): string {
  return formatMoney(value).replace(" грн", "")
}

function moneyRange(min: number, max: number): string {
  return `${money(min)} – ${formatMoney(max)}`
}

function objectLabel(lead: PassportLead): string {
  const kind = lead.propertyType === "house" ? "Будинок" : "Квартира"
  const state = lead.conditionType === "new" ? "новобудова" : "вторинка"
  return `${kind}, ${state}, ${formatArea(lead.totalAreaM2)} м²`
}

function startLabel(value: PassportLead["startWindow"]): string {
  if (value === "soon") return "найближчі 1–2 місяці"
  if (value === "year") return "цього року"
  return "поки прицінюються"
}

function durationLabel(estimate: PassportEstimate): string {
  if (estimate.level === "complex" || estimate.lead.propertyType === "house") return "6–8 місяців"
  if (estimate.lead.conditionType === "secondary") return "5,5–6,5 місяця"
  return "5–6 місяців"
}

function scopeLabel(scope: PassportLead["scope"]): string {
  if (scope === "works_materials") return "робота + матеріали"
  if (scope === "works_materials_furniture") return "робота + матеріали + меблі"
  return "лише робота"
}

function conditionLabel(lead: PassportLead): string {
  if (lead.conditionFallback === "shell") {
    const screed = lead.hasScreed ? "стяжка є" : "стяжки немає"
    const plaster = lead.hasPlaster ? "штукатурка є" : "штукатурки немає"
    return `чорнова коробка, ${screed}, ${plaster}`
  }
  if (lead.conditionFallback === "lived") return "житловий стан"
  if (lead.conditionFallback === "demo") return "потрібен демонтаж"
  return "стан уточнимо на замірі"
}

function kitchenLabel(lead: PassportLead): string {
  if (lead.kitchenLayout === "studio") return "студія, кухня і вітальня разом"
  if (lead.kitchenLayout === "separate") return "окрема кухня"
  return ""
}

function packageText(level: FinishLevel): string {
  const pack = finishPackages[level]
  const wallFinish = pack.walls as WallFinish
  const walls =
    wallFinish === "paint" ? "підготовка стін під фарбу" : wallFinish === "wallpaper" ? "шпалери" : "декоративна штукатурка"
  const floor = pack.floor === "laminate" ? "ламінат" : pack.floor === "vinyl" ? "вініл" : pack.floor === "parquet" ? "паркет" : "плитка"
  const ceiling = pack.ceiling === "suspended" ? "стеля з гіпсокартону" : "натяжна стеля"
  const bath = pack.bath === "bath" ? "ванна" : "душ"
  const tile = pack.tile === "lg" ? "великоформатна плитка" : "плитка середнього формату"
  return `${ceiling}, ${walls}, ${floor}, ${bath}, ${tile}.`
}

function materialsList(lead: PassportLead): string[] {
  const items = [
    lead.hasProject ? `проєкт: ${lead.projectFiles.length} файл(и)` : "",
    lead.hasPlan ? `план: ${lead.planFiles.length} файл(и)` : "",
    lead.currentPhotos.length ? `фото зараз: ${lead.currentPhotos.length}` : "",
    lead.referenceImages.length ? `референси: ${lead.referenceImages.length}` : "",
  ].filter(Boolean)
  return items.length ? items : ["файлів не додано, розрахунок зібрано з відповідей"]
}

function footer(lead: PassportLead, page: number): string {
  return `<div class="footer"><span>Паспорт ремонту · ${escapeHtml(lead.name)} · ${escapeHtml(lead.city)}</span><span>${String(page).padStart(2, "0")} / ${String(TOTAL_PAGES).padStart(2, "0")}</span></div>`
}

function fontFace(file: string, family: string, weight: number): string {
  const data = readFileSync(path.join(process.cwd(), "src", "fonts", file)).toString("base64")
  return `@font-face { font-family: "${family}"; src: url("data:font/ttf;base64,${data}") format("truetype"); font-weight: ${weight}; }`
}

function fontCss(): string {
  return [
    fontFace("NotoSans-Regular.ttf", "Noto Sans", 400),
    fontFace("NotoSans-Bold.ttf", "Noto Sans", 700),
    fontFace("NotoSerif-Regular.ttf", "Noto Serif", 400),
    fontFace("NotoSerif-Bold.ttf", "Noto Serif", 700),
  ].join("\n")
}

function css(): string {
  return `${fontCss()}
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { background: #fff; }
    body {
      font-family: "Noto Sans", sans-serif;
      color: #1c1915;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .sheet {
      width: 210mm;
      height: 297mm;
      page-break-after: always;
      position: relative;
      overflow: hidden;
      background: #f7f2ea;
    }
    .sheet:last-child { page-break-after: auto; }
    .pad { padding: 16mm 16mm 18mm; height: 100%; }
    .kicker {
      font-size: 10px;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #8a5a32;
      font-weight: 700;
    }
    h1, h2, h3 { font-family: "Noto Serif", serif; font-weight: 700; }
    h2 { font-size: 28px; line-height: 1.15; margin: 8px 0 12px; }
    h3 { font-size: 16px; margin-bottom: 6px; }
    p { font-size: 12.5px; line-height: 1.45; color: #3a342c; }
    .small { font-size: 11px; line-height: 1.4; color: #6d6458; }
    .rule { height: 1px; background: #d8cfc0; margin: 12px 0; border: 0; }
    .footer {
      position: absolute;
      left: 16mm;
      right: 16mm;
      bottom: 8mm;
      display: flex;
      justify-content: space-between;
      font-size: 9.5px;
      color: #8a8174;
      letter-spacing: 0.04em;
    }
    .cover { background: #1f2420; color: #f4efe6; }
    .cover .pad { display: flex; flex-direction: column; height: 100%; }
    .cover .kicker { color: #d4b08a; }
    .cover h1 { font-size: 42px; line-height: 0.98; margin: 18px 0 14px; color: #f7f2ea; }
    .cover .lead { font-size: 15px; line-height: 1.45; color: #d9d1c4; max-width: 150mm; }
    .cover-meta { margin-top: 18px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px 18px; }
    .cover-meta div { border-top: 1px solid #3a433c; padding-top: 8px; }
    .cover-meta span { display: block; font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: #b7aa98; }
    .cover-meta strong { display: block; margin-top: 4px; font-size: 15px; color: #f7f2ea; font-weight: 600; }
    .budget-hero { margin-top: auto; background: #f7f2ea; color: #1c1915; padding: 14px 16px 16px; }
    .budget-hero .label { font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase; color: #8a5a32; font-weight: 700; }
    .budget-hero .sum { font-family: "Noto Serif", serif; font-size: 32px; line-height: 1.05; margin-top: 6px; }
    .budget-hero .note { margin-top: 6px; font-size: 12px; color: #5c554b; }
    .stamp {
      display: inline-block;
      width: fit-content;
      border: 1px solid #d4b08a;
      color: #d4b08a;
      font-size: 10px;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      padding: 4px 8px;
      margin-bottom: 18px;
    }
    .cover-fill { margin-top: 24px; display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 18px; }
    .cover-fill h3 { color: #f7f2ea; font-size: 15px; margin-bottom: 8px; }
    .cover-fill li { color: #d9d1c4; font-size: 12px; margin-bottom: 4px; }
    .cover-fill ol { padding-left: 16px; }
    .fact { border-top: 1px solid #3a433c; padding: 10px 0; }
    .fact strong { display: block; color: #f7f2ea; font-size: 18px; font-family: "Noto Serif", serif; }
    .fact span { color: #b7aa98; font-size: 12px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }
    .card { background: #fffdf8; border: 1px solid #e2d8c8; padding: 11px 12px; }
    .card strong { display: block; font-size: 13px; margin-bottom: 4px; }
    .pill-row { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0 12px; }
    .pill { border: 1px solid #d8cfc0; background: #fffdf8; padding: 4px 8px; font-size: 11px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: 6px 0; border-bottom: 1px solid #e4dccf; font-size: 12px; vertical-align: top; }
    th { font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: #8a5a32; font-weight: 700; }
    td.num, th.num { text-align: right; white-space: nowrap; }
    td + td, th + th { padding-left: 8px; }
    .bar-row { display: grid; grid-template-columns: 42mm 1fr 28mm; gap: 8px; align-items: center; margin: 7px 0; }
    .bar-track { height: 8px; background: #e7dfd2; }
    .bar-fill { height: 8px; background: #8a5a32; }
    .scenario { background: #fffdf8; border: 1px solid #e2d8c8; padding: 12px; min-height: 58mm; }
    .scenario.featured { background: #1f2420; color: #f7f2ea; border-color: #1f2420; }
    .scenario.featured p, .scenario.featured .small { color: #d9d1c4; }
    .scenario .price { font-family: "Noto Serif", serif; font-size: 18px; margin: 8px 0 6px; }
    .quote {
      border-left: 3px solid #8a5a32;
      padding: 2px 0 2px 12px;
      margin: 12px 0;
      font-family: "Noto Serif", serif;
      font-size: 15px;
      line-height: 1.35;
    }
    ul { padding-left: 16px; }
    li { font-size: 12.5px; line-height: 1.4; color: #3a342c; margin: 0 0 5px; }
    .step { display: grid; grid-template-columns: 10mm 1fr 32mm; gap: 8px; padding: 7px 0; border-bottom: 1px solid #e4dccf; }
    .step b { font-family: "Noto Serif", serif; font-size: 16px; color: #8a5a32; }
    .next { margin-top: 14px; background: #1f2420; color: #f7f2ea; padding: 14px 16px; }
    .next h3 { color: #f7f2ea; }
    .next p { color: #d9d1c4; margin-top: 6px; }
  `
}

function shareOf(part: number, total: number): number {
  if (total <= 0) return 0
  return Math.round((part / total) * 100)
}

export function renderPassportHtml(id: string, estimate: PassportEstimate, created = new Date()): string {
  const lead = estimate.lead
  const createdLabel = new Intl.DateTimeFormat("uk-UA", { dateStyle: "long" }).format(created)
  const scope = scopeLabel(lead.scope)
  const comment = lead.comment ? escapeHtml(lead.comment) : "Клієнт не додав окремий коментар."
  const kitchen = kitchenLabel(lead)
  const roomsLine = lead.roomCount > 0 ? `, кімнат: ${lead.roomCount}` : ""
  const kitchenLine = kitchen ? `, ${kitchen}` : ""
  const materials = materialsList(lead)
  const duration = durationLabel(estimate)

  const scenarioHtml = (["calm", "modern", "complex"] as FinishLevel[])
    .map((level, index) => {
      const item = estimate.scenarios[level]
      const featured = level === estimate.level ? " featured" : ""
      const title = ["Сценарій A", "Сценарій B", "Сценарій C"][index]
      const kickerColor = featured ? ' style="color:#d4b08a;"' : ""
      const headingColor = featured ? ' style="color:#f7f2ea;"' : ""
      return `<div class="scenario${featured}"><div class="kicker"${kickerColor}>${title}</div><h3${headingColor}>${escapeHtml(item.label)}</h3><div class="price">${money(item.min)} – ${money(item.max)}</div><p class="small">${money(item.minPerM2)} – ${money(item.maxPerM2)} грн/м²</p><p style="margin-top:8px;">${escapeHtml(packageText(level))}</p></div>`
    })
    .join("")

  const articleRows = estimate.articles
    .map(
      (row) =>
        `<tr><td>${escapeHtml(row.name)}</td><td>${escapeHtml(row.inside)}</td><td class="num">${money(row.amount)}</td></tr>`,
    )
    .join("")
  const roomRows = estimate.rooms
    .map(
      (row) =>
        `<tr><td>${escapeHtml(row.name)}</td><td>${formatArea(row.area)} м²</td><td>${escapeHtml(row.scope)}</td><td class="num">${money(row.amount)}</td></tr>`,
    )
    .join("")

  const worksAmount = estimate.articles
    .filter((row) => row.name !== "Матеріали" && row.name !== "Меблі")
    .reduce((sum, row) => sum + row.amount, 0)
  const materialsAmount = estimate.articles.find((row) => row.name === "Матеріали")?.amount || 0
  const furnitureAmount = estimate.articles.find((row) => row.name === "Меблі")?.amount || 0
  const splitTotal = worksAmount + materialsAmount + furnitureAmount || estimate.mid
  const worksShare = shareOf(worksAmount, splitTotal)
  const materialsShare = shareOf(materialsAmount, splitTotal)
  const furnitureShare = shareOf(furnitureAmount, splitTotal)

  const splitCards = [
    `<div class="card"><strong>${money(worksAmount)} грн</strong><p>Роботи майстрів<br>${worksShare}% середини</p></div>`,
    materialsAmount
      ? `<div class="card"><strong>${money(materialsAmount)} грн</strong><p>Матеріали, орієнтовно<br>${materialsShare}% середини</p></div>`
      : `<div class="card"><strong>${money(estimate.mid / lead.totalAreaM2)} грн/м²</strong><p>Середина обраного сценарію<br>на один квадратний метр</p></div>`,
    furnitureAmount
      ? `<div class="card"><strong>${money(furnitureAmount)} грн</strong><p>Меблі, орієнтовно<br>${furnitureShare}% середини</p></div>`
      : `<div class="card"><strong>${escapeHtml(scope)}</strong><p>Склад цього розрахунку<br>${lead.isDistrict ? "ставки Волинської області" : "ставки Луцька"}</p></div>`,
  ].join("")

  const splitBars = [
    `<div class="bar-row"><span>Роботи</span><div class="bar-track"><div class="bar-fill" style="width:${worksShare}%;"></div></div><span>${worksShare}%</span></div>`,
    materialsAmount
      ? `<div class="bar-row"><span>Матеріали</span><div class="bar-track"><div class="bar-fill" style="width:${materialsShare}%;"></div></div><span>${materialsShare}%</span></div>`
      : "",
    furnitureAmount
      ? `<div class="bar-row"><span>Меблі</span><div class="bar-track"><div class="bar-fill" style="width:${furnitureShare}%;"></div></div><span>${furnitureShare}%</span></div>`
      : "",
  ].join("")

  const separateRows = [
    lead.scope === "works"
      ? `<tr><td>Матеріали</td><td>У прайсі робіт їх немає</td><td class="num">окремо</td></tr>`
      : "",
    lead.scope !== "works_materials_furniture"
      ? `<tr><td>Меблі кухні і кімнат</td><td>Рахуємо окремим рядком, якщо оберете цей склад</td><td class="num">окремо</td></tr>`
      : "",
    `<tr><td>Монтаж електрики і фарбування стін</td><td>У прайсі 2026 цих ставок немає</td><td class="num">після заміру</td></tr>`,
    `<tr><td>Двері, світильники, техніка, штори</td><td>Встановлення і моделі уточнюємо окремо</td><td class="num">за вибором</td></tr>`,
  ].join("")

  const included = [
    lead.conditionFallback === "demo" || lead.conditionType === "secondary" ? "Демонтаж і вивіз, якщо він потрібен за станом" : "Підготовка основ за поточним станом",
    "Вирівнювання стін і підлоги, якщо цього ще немає",
    "Стеля, підлога і плінтус житлових зон",
    "Гідроізоляція і плитка санвузла",
    "Точки води і монтаж сантехніки",
    "Сценарій оздоблення з обраного рівня",
  ]

  const pages = `
<section class="sheet cover">
  <div class="pad">
    <div class="stamp">Персональний паспорт · прайс 2026</div>
    <div class="kicker">Паспорт ремонту · ${escapeHtml(lead.city)}</div>
    <h1>${escapeHtml(objectLabel(lead))}</h1>
    <p class="lead">Орієнтир бюджету, складу робіт і строків. Зібрано з відповідей клієнта та доданих матеріалів.</p>
    <div class="cover-meta">
      <div><span>Клієнт</span><strong>${escapeHtml(lead.name)}</strong></div>
      <div><span>Документ</span><strong>${escapeHtml(id)}</strong></div>
      <div><span>Об’єкт</span><strong>${escapeHtml(lead.city)}</strong></div>
      <div><span>Дата</span><strong>${escapeHtml(createdLabel)}</strong></div>
      <div><span>Рівень</span><strong>${escapeHtml(estimate.levelLabel)}</strong></div>
      <div><span>Склад</span><strong>${escapeHtml(scope)}</strong></div>
    </div>
    <div class="cover-fill">
      <div>
        <h3>Що всередині паспорта</h3>
        <ol>
          <li>Що отримали від вас і на чому зібрано розрахунок</li>
          <li>Три сценарії бюджету без змішування комплектацій</li>
          <li>Звідки береться сума і як вона ділиться по зонах</li>
          <li>Етапи, строки і пункти, які часто забувають</li>
          <li>Як порівнювати підрядників і що підготувати до заміру</li>
        </ol>
      </div>
      <div>
        <div class="fact"><strong>${escapeHtml(duration)}</strong><span>орієнтовний строк робіт після старту</span></div>
        <div class="fact"><strong>3 сценарії</strong><span>спокійніше, сучасний ремонт, складніший інтер’єр</span></div>
        <div class="fact"><strong>1 година</strong><span>замір, щоб зафіксувати суму</span></div>
      </div>
    </div>
    <div class="budget-hero">
      <div class="label">Обраний сценарій · ${escapeHtml(estimate.levelLabel)}</div>
      <div class="sum">${moneyRange(estimate.min, estimate.max)}</div>
      <div class="note">${escapeHtml(estimate.priceNote)} Це орієнтир до заміру, не договірна ціна.</div>
    </div>
  </div>
  <div class="footer" style="color:#b7aa98;"><span>Розрахунок за даними заявки</span><span>01 / 09</span></div>
</section>

<section class="sheet">
  <div class="pad">
    <div class="kicker">Розділ 02</div>
    <h2>Що ми отримали від вас</h2>
    <p>Паспорт зібрано з відповідей віджета і доданих файлів. Фото й референси допомагають звірити стан і рівень оздоблення на замірі.</p>
    <hr class="rule" />
    <div class="grid-2">
      <div class="card"><strong>Об’єкт зараз</strong><p>${escapeHtml(objectLabel(lead))}. ${escapeHtml(conditionLabel(lead).charAt(0).toUpperCase() + conditionLabel(lead).slice(1))}. Локація: ${escapeHtml(lead.city)}.</p></div>
      <div class="card"><strong>Бажаний результат</strong><p>Рівень: ${escapeHtml(estimate.levelLabel)}. Склад розрахунку: ${escapeHtml(scope)}. Старт: ${escapeHtml(startLabel(lead.startWindow))}.</p></div>
    </div>
    <div class="pill-row">${materials.map((item) => `<span class="pill">${escapeHtml(item)}</span>`).join("")}</div>
    <h3>Джерело площі</h3>
    <p>${escapeHtml(estimate.areaKnownFrom.charAt(0).toUpperCase() + estimate.areaKnownFrom.slice(1))}. Загальна площа ${formatArea(lead.totalAreaM2)} м²${roomsLine}${kitchenLine}, санвузлів: ${lead.bathroomCount}.</p>
    <div class="quote">${escapeHtml(estimate.insight)}</div>
    <h3>Коментар клієнта</h3>
    <p>${comment}</p>
    <h3 style="margin-top:12px;">Що підтвердимо на замірі</h3>
    <ul>
      <li>Точні площі й висоти, якщо плану ще немає в розібраному вигляді.</li>
      <li>Стан санвузла, основ і обсяг демонтажу після огляду.</li>
      <li>Чи входять матеріали, кухня і меблі в договір.</li>
      <li>Монтаж електрики, фарбування стін, двері і світло, яких немає в поточному прайсі робіт.</li>
    </ul>
  </div>
  ${footer(lead, 2)}
</section>

<section class="sheet">
  <div class="pad">
    <div class="kicker">Розділ 03</div>
    <h2>Три сценарії бюджету</h2>
    <p>Один об’єкт, три рівні комплектації. Підсвічений сценарій відповідає рівню з ваших референсів або обраної кнопки.</p>
    <div class="grid-3" style="margin-top:14px;">${scenarioHtml}</div>
    <hr class="rule" />
    <h3>Що входить у розрахунок робіт</h3>
    <div class="grid-2">
      <ul>${included.slice(0, 3).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
      <ul>${included.slice(3).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    </div>
    <h3 style="margin-top:12px;">Що рахуємо окремо, щоб не змішувати бюджети</h3>
    <table>
      <thead><tr><th>Позиція</th><th>Навіщо окремо</th><th class="num">Орієнтир</th></tr></thead>
      <tbody>${separateRows}</tbody>
    </table>
    <p class="small" style="margin-top:10px;">${escapeHtml(estimate.priceNote)}</p>
  </div>
  ${footer(lead, 3)}
</section>

<section class="sheet">
  <div class="pad">
    <div class="kicker">Розділ 04</div>
    <h2>Звідки береться сума</h2>
    <p>Для розмови беремо середину обраного сценарію: <strong>${formatMoney(estimate.mid)}</strong>. Після заміру цифра має лишитися всередині вилки, якщо обсяг не зміниться.</p>
    <div class="grid-3" style="margin:14px 0 8px;">${splitCards}</div>
    ${splitBars}
    <hr class="rule" />
    <h3>Розклад по статтях</h3>
    <table>
      <thead><tr><th>Стаття</th><th>Що всередині</th><th class="num">Сума, грн</th></tr></thead>
      <tbody>
        ${articleRows}
        <tr><td><strong>Разом, середина</strong></td><td>${escapeHtml(scope)}</td><td class="num"><strong>${money(estimate.mid)}</strong></td></tr>
      </tbody>
    </table>
  </div>
  ${footer(lead, 4)}
</section>

<section class="sheet">
  <div class="pad">
    <div class="kicker">Розділ 05</div>
    <h2>По зонах</h2>
    <p>Середина бюджету розкладена по зонах. Якщо площі кухні чи санвузла не вказані, використано типову частку від загальної площі.</p>
    <table style="margin-top:10px;">
      <thead><tr><th>Зона</th><th>Площа</th><th>Що робимо</th><th class="num">Орієнтир</th></tr></thead>
      <tbody>
        ${roomRows}
        <tr><td><strong>Разом</strong></td><td></td><td>Середина обраного сценарію</td><td class="num"><strong>${money(estimate.mid)}</strong></td></tr>
      </tbody>
    </table>
    <hr class="rule" />
    <div class="grid-2">
      <div class="card"><strong>Де найлегше зекономити</strong><p>Житлові кімнати і коридор. Картинку інтер’єру зазвичай тримають вітальня і санвузол.</p></div>
      <div class="card"><strong>Де економія б’є по результату</strong><p>Гідроізоляція, вирівнювання і сантехніка. Саме ці статті потім видно на чистовому оздобленні.</p></div>
    </div>
    <div class="quote">На замірі першими дивимось санвузол і геометрію стін. Саме там найчастіше з’являється різниця між відповідями і реальним обсягом.</div>
    <h3 style="margin-top:12px;">Що варто вирішити до старту закупівель</h3>
    <div class="grid-3">
      <div class="card"><strong>Підлога</strong><p>Яке покриття лишаємо в житлових кімнатах і коридорі.</p></div>
      <div class="card"><strong>Санвузол</strong><p>Ванна чи душ, і який формат плитки ставимо в цій площі.</p></div>
      <div class="card"><strong>Кухня</strong><p>Чи входить кухня в наш договір, чи ви комплектуєте її самі.</p></div>
    </div>
  </div>
  ${footer(lead, 5)}
</section>

<section class="sheet">
  <div class="pad">
    <div class="kicker">Розділ 06</div>
    <h2>Етапи і терміни</h2>
    <p>Орієнтовний строк для цього об’єкта: <strong>${escapeHtml(duration)}</strong>. Старт у заявці: ${escapeHtml(startLabel(lead.startWindow))}.</p>
    <div style="margin-top:12px;">
      <div class="step"><b>01</b><div><strong>Замір і фіксація обсягу</strong><p>Уточнюємо площі, санвузол, стан стяжки і комплектацію.</p></div><span class="small">перед стартом</span></div>
      <div class="step"><b>02</b><div><strong>Договір і графік закупівель</strong><p>Чистові з довгим строком поставки краще обрати до старту чорнових.</p></div><span class="small">до старту</span></div>
      <div class="step"><b>03</b><div><strong>Демонтаж і вивіз</strong><p>Звільнення основ від старих покриттів, якщо це потрібно за станом.</p></div><span class="small">1–1,5 тижня</span></div>
      <div class="step"><b>04</b><div><strong>Інженерія</strong><p>Вода, каналізація, закладні під кондиціонер. Електрику уточнюємо окремо.</p></div><span class="small">3–4 тижні</span></div>
      <div class="step"><b>05</b><div><strong>Чорнові основи</strong><p>Стяжка з часом на висихання, штукатурка, гідроізоляція.</p></div><span class="small">5–7 тижнів</span></div>
      <div class="step"><b>06</b><div><strong>Плитка</strong><p>Санвузол і мокрі зони. 3–4 тижні.</p></div><span class="small">після основ</span></div>
      <div class="step"><b>07</b><div><strong>Чистове оздоблення</strong><p>Підлога, стелі, підготовка стін. Фарбування стін уточнюємо окремо.</p></div><span class="small">4–5 тижнів</span></div>
      <div class="step"><b>08</b><div><strong>Монтаж і здача</strong><p>Сантехніка, прибирання, акт. Світло і двері — після підтвердження комплектації.</p></div><span class="small">1,5–2 тижні</span></div>
    </div>
    <div class="quote">Строк зсувається, якщо після відкриття основ змінюється обсяг. Такі речі якраз і тримає вилка бюджету до заміру.</div>
  </div>
  ${footer(lead, 6)}
</section>

<section class="sheet">
  <div class="pad">
    <div class="kicker">Розділ 07</div>
    <h2>Що часто забувають закласти</h2>
    <p>Саме ці пункти найчастіше створюють відчуття, що ремонт раптом подорожчав. У паспорті вони названі заздалегідь, навіть якщо частина ще не входить у ${money(estimate.mid)} грн.</p>
    <table style="margin-top:10px;">
      <thead><tr><th>Пункт</th><th>Чому з’являється пізно</th><th>Як враховано тут</th></tr></thead>
      <tbody>
        <tr><td>Монтаж електрики</td><td>У прайсі робіт 2026 цієї ставки немає</td><td>Уточнюємо після заміру</td></tr>
        <tr><td>Фарбування стін</td><td>У прайсі є підготовка, самої ставки фарбування немає</td><td>Уточнюємо після заміру</td></tr>
        <tr><td>Світильники</td><td>Монтаж і моделі клієнт часто лишає «на потім»</td><td>Окремо, за вибором</td></tr>
        <tr><td>Міжкімнатні двері</td><td>Їх згадують уже після оздоблення стін</td><td>Встановлення уточнюємо окремо</td></tr>
        <tr><td>Траса під кондиціонер</td><td>Після чистових штробити вже пізно і дорого</td><td>Закладну варто підтвердити до старту</td></tr>
        <tr><td>Матеріали</td><td>Їх плутають із ціною робіт</td><td>${lead.scope === "works" ? "Не входять у цей кошторис" : "Додані орієнтовно"}</td></tr>
        <tr><td>Меблі, техніка, штори</td><td>Це вже облаштування, не лише ремонт</td><td>${lead.scope === "works_materials_furniture" ? "Меблі додані орієнтовно, техніка і штори окремо" : "Не входять"}</td></tr>
        <tr><td>Тимчасове житло</td><td>Під час робіт на об’єкті часто неможливо жити</td><td>Варто планувати окремо</td></tr>
      </tbody>
    </table>
    <hr class="rule" />
    <h3>Короткий чекліст до заміру</h3>
    <div class="grid-2">
      <ul>
        <li>План приміщення або хоча б обміри рулеткою</li>
        <li>Фото санвузла і поточного стану крупно</li>
        <li>Чи є лічильники і де вони стоять</li>
      </ul>
      <ul>
        <li>Які меблі точно залишаються</li>
        <li>Чи потрібна кухня в нашому договорі</li>
        <li>Питання щодо строку заселення</li>
      </ul>
    </div>
    <div class="quote">Чим раніше названі дрібниці, тим спокійніше виглядає фінальний кошторис. Несподіванка майже завжди дорожча за сам пункт.</div>
  </div>
  ${footer(lead, 7)}
</section>

<section class="sheet">
  <div class="pad">
    <div class="kicker">Розділ 08</div>
    <h2>Як порівнювати пропозиції підрядників</h2>
    <p>Дві цифри за метр майже ніколи не означають один і той самий ремонт. Перед вибором варто звести пропозиції до однієї комплектації — тоді різниця стає чесною.</p>
    <table style="margin-top:10px;">
      <thead><tr><th>Питання</th><th>Навіщо питати</th></tr></thead>
      <tbody>
        <tr><td>Ціна за роботи чи за роботи з матеріалами?</td><td>Інакше дешевший рядок може виявитися лише працею</td></tr>
        <tr><td>Чорнові і чистові пораховані окремо?</td><td>Так видно, де економлять на сумішах і де — на плитці</td></tr>
        <tr><td>Монтаж електрики входить у суму?</td><td>У цьому паспорті його немає в прайсі робіт, тому його легко пропустити</td></tr>
        <tr><td>Яка підготовка стін під фарбу?</td><td>Рівна основа тримає чистове оздоблення</td></tr>
        <tr><td>Двері, сантехніка, світло входять?</td><td>Саме ці позиції часто випадають із красивої ціни за м²</td></tr>
        <tr><td>Що буде, якщо після демонтажу відкриється сюрприз?</td><td>Має бути зрозумілий порядок доплат, не усна домовленість</td></tr>
        <tr><td>Як фіксується графік оплат?</td><td>Оплата має йти за етапи, не лише за календар</td></tr>
        <tr><td>Яка гарантія і що вона покриває?</td><td>Гарантія на роботи і на матеріали — різні речі</td></tr>
      </tbody>
    </table>
    <hr class="rule" />
    <h3>Що має бути в договорі</h3>
    <div class="grid-2">
      <ul>
        <li>Перелік робіт і приміщень</li>
        <li>Хто купує матеріали і за яким кошторисом</li>
        <li>Строки етапів і порядок приймання</li>
      </ul>
      <ul>
        <li>Як оформлюють додаткові роботи</li>
        <li>Графік платежів</li>
        <li>Гарантійні зобов’язання письмово</li>
      </ul>
    </div>
    <div class="quote">Хороший підрядник спокійно розкладає ціну. Якщо відповідь лише «у нас під ключ стільки за метр», порівнювати ще рано.</div>
    <h3>Швидка перевірка будь-якого кошторису</h3>
    <div class="grid-3">
      <div class="card"><strong>Однакова площа</strong><p>Порівнюйте суму за той самий метраж і той самий перелік приміщень.</p></div>
      <div class="card"><strong>Однаковий склад</strong><p>Якщо в одній ціні є матеріали, а в іншій немає — це різні продукти.</p></div>
      <div class="card"><strong>Однаковий клас</strong><p>Великий формат плитки і складніша стеля не можуть коштувати як базове оновлення.</p></div>
    </div>
  </div>
  ${footer(lead, 8)}
</section>

<section class="sheet">
  <div class="pad">
    <div class="kicker">Розділ 09</div>
    <h2>Наступний крок</h2>
    <p>Паспорт дає орієнтир і мову для розмови. Точну суму для договору фіксуємо після заміру в Луцьку або Луцькому районі. Замір займає близько години.</p>
    <div class="grid-2" style="margin-top:12px;">
      <div class="card"><strong>Що зробимо на зустрічі</strong><p>Перевіримо площі й висоти, санвузол, стан основ. Звіримо відповіді віджета з тим, що видно на об’єкті.</p></div>
      <div class="card"><strong>Що отримаєте після</strong><p>Уточнений кошторис по сценарію, який оберете, графік етапів і список рішень до старту закупівель.</p></div>
    </div>
    <div class="next">
      <h3>Можна одразу узгодити час заміру</h3>
      <p>Менеджер передзвонить, уже маючи цей паспорт. Повторно розповідати задачу з нуля не потрібно.</p>
      <p><strong>${escapeHtml(lead.name)}</strong> · ${escapeHtml(lead.phone ? formatPhone(lead.phone) : "телефон у заявці")}</p>
      <p>${escapeHtml(brand.address)}<br>${escapeHtml(brand.phones.map((phone) => phone.label).join(" · "))}<br>${escapeHtml(brand.email)} · ${escapeHtml(brand.hours)}</p>
    </div>
    <hr class="rule" />
    <h3>Що взяти на замір</h3>
    <div class="grid-2">
      <ul>
        <li>Цей паспорт, навіть якщо дивились його з телефона</li>
        <li>2–3 референси, від яких не хочете відходити</li>
        <li>Питання щодо кухні, техніки і строку заселення</li>
      </ul>
      <ul>
        <li>Доступ до санвузла</li>
        <li>Якщо є — план або старі обміри</li>
        <li>Розуміння строку старту робіт</li>
      </ul>
    </div>
    <h3 style="margin-top:8px;">Важливо про цей документ</h3>
    <p>Розрахунок орієнтовний. Він зібраний за відповідями клієнта і доданими матеріалами, без виїзду на об’єкт. ${escapeHtml(estimate.priceNote)}</p>
    <p class="small" style="margin-top:10px;">Документ ${escapeHtml(id)} підготовлено ${escapeHtml(createdLabel)} для клієнта ${escapeHtml(lead.name)}. Після заміру цей файл можна оновити, зберігши ту саму структуру.</p>
  </div>
  ${footer(lead, 9)}
</section>
`

  return `<!DOCTYPE html>
<html lang="uk"><head><meta charset="UTF-8" /><title>Паспорт ремонту · ${escapeHtml(lead.name)}</title>
<style>${css()}</style></head><body>${pages}</body></html>`
}
