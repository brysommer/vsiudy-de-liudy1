import { brand } from "@/config/brand"
import { services, type ServicePageData } from "@/config/services"

export function ServiceView({ page }: { page: ServicePageData }) {
  const others = services.filter((item) => item.slug !== page.slug)

  return (
    <main>
      <article className="service wrap">
        <p className="offer-kicker">{brand.cityLine}</p>
        <h1>{page.h1}</h1>
        <p className="lead">{page.lead}</p>
        <div className="segment-actions">
          <a className="action-calc" href="/rozrakhunok">
            Порахувати вартість
          </a>
          <a className="action-call" href={brand.phones[0].href}>
            Зателефонувати
          </a>
        </div>
        {page.sections.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            <p>{section.text}</p>
          </section>
        ))}
        <nav className="service-more" aria-label="Інші послуги">
          <h2>Інші напрямки</h2>
          <ul>
            {others.map((item) => (
              <li key={item.slug}>
                <a href={`/${item.slug}`}>{item.nav}</a>
              </li>
            ))}
            <li>
              <a href="/poslugy">Усі послуги</a>
            </li>
          </ul>
        </nav>
      </article>
      <section className="close-cta wrap">
        <h2>Порахуємо ваш ремонт</h2>
        <p>
          Порахуйте орієнтир або зателефонуйте. Працюємо в Луцьку та Луцькому районі.
        </p>
        <div className="segment-actions">
          <a className="action-call" href={brand.phones[0].href}>
            Зателефонувати
          </a>
          <a className="action-calc" href="/rozrakhunok">
            Порахувати вартість
          </a>
        </div>
      </section>
    </main>
  )
}
