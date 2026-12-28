import { brand } from "@/config/brand"

function Logo() {
  return (
    <span className="mark" aria-label={brand.name}>
      <span className="mark-name">Vsiudy</span>
      <span className="mark-rest">de liudy</span>
    </span>
  )
}

export function SiteHeader() {
  return (
    <header className="header">
      <div className="wrap header-inner">
        <Logo />
        <div className="phones">
          {brand.phones.map((phone) => (
            <a key={phone.href} href={phone.href}>
              {phone.label}
            </a>
          ))}
        </div>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid reveal">
        <div>
          <Logo />
          <p className="footer-hours">{brand.hours}</p>
        </div>
        <div>
          <h2>Адреса</h2>
          <p>
            <a href={brand.addressHref}>{brand.address}</a>
          </p>
        </div>
        <div>
          <h2>Зв’язок</h2>
          {brand.phones.map((phone) => (
            <p key={phone.href}>
              <a href={phone.href}>{phone.label}</a>
            </p>
          ))}
          <p>
            <a href={`mailto:${brand.email}`}>{brand.email}</a>
          </p>
          <h2 className="footer-subhead">Ми в мережі</h2>
          {brand.socials.map((item) => (
            <p key={item.href}>
              <a href={item.href} target="_blank" rel="noopener noreferrer">
                {item.label}
              </a>
            </p>
          ))}
        </div>
      </div>
    </footer>
  )
}
