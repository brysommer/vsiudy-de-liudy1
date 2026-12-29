import type { Metadata } from "next"
import { brand } from "@/config/brand"
import { companyServices } from "@/config/company-services"
import { services } from "@/config/services"

export const metadata: Metadata = {
  title: "Послуги компанії у Луцьку",
  description:
    "Послуги «Всюди, де люди» у Луцьку та Луцькому районі: ремонт під ключ, оздоблення, інженерія, фасад, меблі і сервіс.",
  alternates: { canonical: "/poslugy" },
}

export default function ServicesIndexPage() {
  return (
    <main>
      <article className="service wrap">
        <p className="offer-kicker">{brand.cityLine}</p>
        <h1>Послуги компанії</h1>
        <p className="lead">
          Головний напрямок — ремонт під ключ. Нижче повний список робіт, які виконує команда в Луцьку та Луцькому
          районі. Орієнтир ремонту можна порахувати на сайті, інші послуги уточнюємо телефоном.
        </p>
        <div className="segment-actions">
          <a className="action-calc" href="/rozrakhunok">
            Порахувати вартість
          </a>
          <a className="action-call" href={brand.phones[0].href}>
            Зателефонувати
          </a>
        </div>
        <h2>Ремонт під ваш об’єкт</h2>
        <ul className="service-list">
          {services.map((item) => (
            <li key={item.slug}>
              <a href={`/${item.slug}`}>
                <strong>{item.nav}</strong>
                <span>{item.lead}</span>
              </a>
            </li>
          ))}
        </ul>
        {companyServices.map((group) => (
          <section className="service-group" key={group.title}>
            <h2>{group.title}</h2>
            <ul>
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </article>
    </main>
  )
}
