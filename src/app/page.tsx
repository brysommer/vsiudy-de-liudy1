import Image from "next/image"
import { Calculator } from "@/components/Calculator"
import { Gallery } from "@/components/Gallery"
import { brand } from "@/config/brand"
import kitchen from "@/lib/design-online/pic1.jpg"
import bedroom from "@/lib/design/photo_2026-12-15_13-56-59.jpg"
import fireplace from "@/lib/design/photo_2026-12-15_13-56-52.jpg"
import noteTurnkey from "@/lib/sketchnotai/pexels-cottonbro-7504599.jpg"
import noteEstimate from "@/lib/sketchnotai/pexels-cottonbro-7483042.jpg"
import noteMaterials from "@/lib/sketchnotai/pexels-cottonbro-7482648.jpg"
import noteProject from "@/lib/sketchnotai/pexels-cottonbro-7484789.jpg"
import noteChanges from "@/lib/sketchnotai/pexels-ron-lach-9616041.jpg"
import noteWarranty from "@/lib/sketchnotai/pexels-ron-lach-9626365.jpg"
import shot01 from "@/lib/gallery/2026-12-16_141047.png"
import shot02 from "@/lib/gallery/2026-12-16_141133.png"
import shot03 from "@/lib/gallery/2026-12-16_141144.png"
import shot04 from "@/lib/gallery/2026-12-16_141156.png"
import shot05 from "@/lib/gallery/2026-12-16_141207.png"
import shot06 from "@/lib/gallery/2026-12-16_141222.png"
import shot07 from "@/lib/gallery/2026-12-16_141240.png"
import shot08 from "@/lib/gallery/2026-12-16_141304.png"
import shot09 from "@/lib/gallery/2026-12-16_141317.png"
import shot10 from "@/lib/gallery/2026-12-16_141328.png"
import shot11 from "@/lib/gallery/2026-12-16_141348.png"
import shot12 from "@/lib/gallery/2026-12-16_141359.png"
import shot13 from "@/lib/gallery/2026-12-16_141415.png"
import shot14 from "@/lib/gallery/2026-12-16_141431.png"
import shot15 from "@/lib/gallery/2026-12-16_141443.png"
import shot16 from "@/lib/gallery/2026-12-16_141503.png"
import shot17 from "@/lib/gallery/2026-12-16_141526.png"
import shot18 from "@/lib/gallery/2026-12-16_141538.png"
import shot19 from "@/lib/gallery/2026-12-16_141551.png"
import shot20 from "@/lib/gallery/2026-12-16_141609.png"
import shot21 from "@/lib/gallery/2026-12-16_141626.png"
import shot22 from "@/lib/gallery/2026-12-16_141644.png"
import shot23 from "@/lib/gallery/2026-12-16_141705.png"
import shot24 from "@/lib/gallery/2026-12-16_141718.png"
import shot25 from "@/lib/gallery/2026-12-16_141744.png"
import shot26 from "@/lib/gallery/2026-12-16_141755.png"
import shot27 from "@/lib/gallery/2026-12-16_141819.png"
import shot28 from "@/lib/gallery/2026-12-16_141836.png"

const gallery = [
  shot01, shot02, shot03, shot04, shot05, shot06, shot07, shot08,
  shot09, shot10, shot11, shot12, shot13, shot14, shot15, shot16,
  shot17, shot18, shot19, shot20, shot21, shot22, shot23, shot24,
  shot25, shot26, shot27, shot28,
]

const reasons = [
  {
    title: "Під ключ",
    text: "Проєкт, ремонт і клінінг перед заїздом веде одна команда. Графіки майстрів, закупівлі й здачу об’єкта зводимо ми, тож інших підрядників шукати не потрібно.",
    image: noteTurnkey,
    focus: "center 38%",
  },
  {
    title: "Прозорий розрахунок",
    text: "Вартість робіт рахуємо відкрито і фіксуємо в договорі. До старту видно, що входить у суму і як зміниться кошторис, якщо зміниться обсяг.",
    image: noteEstimate,
  },
  {
    title: "Матеріали",
    text: "Підбираємо матеріали під інтер’єр, маємо на них знижку і привозимо на об’єкт. Вам не потрібно об’їжджати склади і стикувати доставку з графіком робіт.",
    image: noteMaterials,
  },
  {
    title: "З проєктом і без",
    text: "Готовий дизайн-проєкт беремо в роботу і втілюємо як є. Якщо проєкту ще немає, починаємо з ваших побажань і ведемо ремонт без окремого бюро.",
    image: noteProject,
  },
  {
    title: "Зміни в процесі",
    text: "Нові ідеї майже завжди з’являються вже на об’єкті. Перераховуємо обсяг і вносимо зміну, коли вона робить інтер’єр кращим.",
    image: noteChanges,
    focus: "center 28%",
  },
  {
    title: "Строки і гарантія",
    text: "Термін називаємо до початку робіт. На виконане даємо гарантію.",
    image: noteWarranty,
    focus: "center 68%",
  },
]

export default function HomePage() {
  return (
    <main>
      <section className="works" aria-label="Інтер’єри">
        <div className="collage">
          <figure className="collage-tall collage-kitchen">
            <Image src={kitchen} alt="Кухня з дерев’яною стіною і нішею" fill priority sizes="(min-width: 720px) 34vw, 100vw" />
          </figure>
          <figure className="collage-tall">
            <Image
              src={bedroom}
              alt="Спальня з дерев’яним узголів’ям"
              fill
              sizes="(min-width: 720px) 34vw, 100vw"
            />
          </figure>
          <figure className="collage-tall">
            <Image src={fireplace} alt="Вітальня з каміном і диваном" fill sizes="(min-width: 720px) 34vw, 100vw" />
          </figure>
        </div>
        <div className="works-foot">
          <p className="works-caption">Оздоблення, яке залишається після ремонту під ключ</p>
          <a className="scroll-down" href="#rozrakhunok">
            До розрахунку
          </a>
        </div>
      </section>
      <Calculator />
      <section className="segments" aria-label="Чому обирають нас">
        {reasons.map((item) => (
          <article className="segment" key={item.title}>
            <div className="segment-copy">
              <span className="segment-mark" aria-hidden="true" />
              <h2>{item.title}</h2>
              <p>{item.text}</p>
              <div className="segment-actions">
                <a href={brand.phones[0].href}>Зателефонувати →</a>
                <a href="#rozrakhunok">Почати розрахунок →</a>
              </div>
            </div>
            <div className={item.image.height > item.image.width ? "segment-visual is-portrait" : "segment-visual"}>
              <Image
                src={item.image}
                alt=""
                className="segment-img"
                sizes="414px"
                quality={90}
                style={"focus" in item ? { objectPosition: item.focus } : undefined}
              />
            </div>
          </article>
        ))}
      </section>
      <Gallery photos={gallery} />
    </main>
  )
}
