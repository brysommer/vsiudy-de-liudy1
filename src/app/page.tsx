import type { Metadata } from "next"
import Image from "next/image"
import { Gallery } from "@/components/Gallery"
import { brand } from "@/config/brand"
import { gallery } from "@/config/gallery"
import { services } from "@/config/services"
import kitchen from "@/lib/design-online/pic1.jpg"
import bedroom from "@/lib/design/photo_2026-12-15_13-56-59.jpg"
import living from "@/lib/design/photo_2026-12-15_13-56-52.jpg"
import noteTurnkey from "@/lib/sketchnotai/pexels-cottonbro-7504599.jpg"
import noteEstimate from "@/lib/sketchnotai/pexels-cottonbro-7483042.jpg"
import noteMaterials from "@/lib/sketchnotai/pexels-cottonbro-7482648.jpg"
import noteProject from "@/lib/sketchnotai/pexels-cottonbro-7484789.jpg"
import noteChanges from "@/lib/sketchnotai/pexels-ron-lach-9616041.jpg"
import noteWarranty from "@/lib/sketchnotai/pexels-ron-lach-9626365.jpg"

export const metadata: Metadata = {
  title: { absolute: "Ремонт під ключ у Луцьку — Всюди, де люди" },
  description:
    "Ремонт під ключ у Луцьку та Луцькому районі. Розрахунок показує орієнтовну вартість робіт без матеріалів.",
  alternates: { canonical: "/" },
}

const reasons = [
  {
    title: "Під ключ",
    text: "Проєкт, ремонт і клінінг перед заїздом веде одна команда. Графіки майстрів, закупівлі й здачу об’єкта зводимо ми, тож шукати окремих підрядників і стикувати їх між собою не потрібно. Від першої розмови до ключів процес лишається в одних руках.",
    image: noteTurnkey,
    alt: "Дизайнер збирає 3D-модель меблів на моніторі",
    focus: "center 38%",
  },
  {
    title: "Прозорий розрахунок",
    text: "Вартість робіт рахуємо відкрито і фіксуємо в договорі. До старту видно, що входить у суму і як зміниться кошторис, якщо зміниться обсяг. Розрахунок показує орієнтир по роботах у Луцьку та Луцькому районі, без вартості матеріалів.",
    image: noteEstimate,
    alt: "Креслення меблів із розмірами на аркуші",
  },
  {
    title: "Матеріали",
    text: "Підбираємо матеріали під інтер’єр, маємо на них знижку і привозимо на об’єкт. Вам не потрібно об’їжджати склади і стикувати доставку з графіком робіт. Колір, фактуру і кількість узгоджуємо заздалегідь, щоб ремонт не зупинявся через відсутню позицію.",
    image: noteMaterials,
    alt: "Ескіз інтер’єру і дерев’яні зразки матеріалів",
  },
  {
    title: "Інтер’єр так, як ви хочете",
    text: "Проєкту ще немає — дизайнер збере побажання і зробить його під ваш смак, планування і бюджет. Якщо проєкт у вас уже є, беремо його в роботу і виконуємо так, як задумано. Доводимо все до готового інтер’єру, без потреби шукати окреме бюро.",
    image: noteProject,
    alt: "Креслення корпусних меблів і зразки оздоблення",
  },
  {
    title: "Зміни в процесі",
    text: "Нові ідеї майже завжди з’являються вже на об’єкті, коли простір уже видно наживо. Коли зміна робить інтер’єр кращим, перераховуємо обсяг і вносимо її в роботу. До того, як майстри продовжать, ви бачите, як вона вплине на кошторис і на строк.",
    image: noteChanges,
    alt: "Рука домальовує ескіз інтер’єру олівцем",
    focus: "center 28%",
  },
  {
    title: "Строки і гарантія",
    text: "Термін називаємо до початку робіт, щоб ви могли планувати переїзд і свої справи. Графік тримаємо разом із майстрами і кажемо заздалегідь, якщо на об’єкті щось зміщується. На виконане даємо гарантію, тож після здачі є до кого звернутися.",
    image: noteWarranty,
    alt: "План приміщення на аркуші біля води",
    focus: "center 68%",
  },
]

export default function HomePage() {
  return (
    <main>
      <section className="works" aria-label="Інтер’єри">
        <div className="collage">
          <figure className="collage-tall collage-kitchen reveal">
            <Image src={kitchen} alt="Кухня з дерев’яною стіною і нішею" fill sizes="(min-width: 720px) 34vw, 100vw" />
          </figure>
          <figure className="collage-tall collage-bedroom reveal">
            <Image
              src={bedroom}
              alt="Спальня з дерев’яним узголів’ям"
              fill
              sizes="(min-width: 720px) 34vw, 100vw"
            />
          </figure>
          <figure className="collage-tall collage-living reveal">
            <Image src={living} alt="Вітальня з каміном і диваном" fill priority sizes="(min-width: 720px) 34vw, 100vw" />
          </figure>
        </div>
        <div className="works-foot reveal">
          <p className="works-caption">Оздоблення, яке залишається після ремонту під ключ</p>
        </div>
      </section>
      <section className="offer wrap">
        <p className="offer-kicker">{brand.name}</p>
        <h1>Ремонт під ключ у Луцьку</h1>
        <p className="lead">
          Робимо ремонт квартир і будинків у Луцьку та Луцькому районі: від проєкту до здачі. Одна команда веде роботи,
          матеріали і строки.
        </p>
        <div className="segment-actions">
          <a className="action-calc" href="/rozrakhunok">Порахувати вартість</a>
          <a className="action-call" href={brand.phones[0].href}>Зателефонувати</a>
        </div>
      </section>
      <section className="home-services wrap" aria-label="Напрямки ремонту">
        <h2>Ремонт під ваш об’єкт</h2>
        <ul>
          {services.map((item) => (
            <li key={item.slug}>
              <a href={`/${item.slug}`}>{item.nav}</a>
            </li>
          ))}
          <li>
            <a href="/poslugy">Усі послуги компанії</a>
          </li>
        </ul>
      </section>
      <section className="segments" aria-label="Чому обирають нас">
        {reasons.map((item) => (
          <article className="segment" key={item.title}>
            <div className="segment-copy reveal">
              <span className="segment-mark" aria-hidden="true" />
              <h2>{item.title}</h2>
              <p>{item.text}</p>
              <div className="segment-actions">
                <a className="action-call" href={brand.phones[0].href}>Зателефонувати</a>
                <a className="action-calc" href="/rozrakhunok">Порахувати вартість</a>
              </div>
            </div>
            <div className={item.image.height > item.image.width ? "segment-visual is-portrait reveal" : "segment-visual reveal"}>
              <Image
                src={item.image}
                alt={item.alt}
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
      <section className="close-cta wrap reveal">
        <h2>Порахуємо ваш ремонт</h2>
        <p>
          Порахуйте орієнтир робіт або зателефонуйте. Працюємо в Луцьку та Луцькому районі, у кошторисі лише
          роботи, без вартості матеріалів.
        </p>
        <div className="segment-actions">
          <a className="action-call" href={brand.phones[0].href}>Зателефонувати</a>
          <a className="action-calc" href="/rozrakhunok">Порахувати вартість</a>
        </div>
      </section>
    </main>
  )
}
