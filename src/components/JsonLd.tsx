import { brand } from "@/config/brand"
import { absoluteUrl, siteName } from "@/config/seo"

export function JsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    name: siteName,
    url: absoluteUrl("/"),
    email: brand.email,
    telephone: brand.phones.map((phone) => phone.href.replace("tel:", "")),
    address: {
      "@type": "PostalAddress",
      streetAddress: "проспект Президента Грушевського, 30",
      addressLocality: "Луцьк",
      addressCountry: "UA",
    },
    areaServed: [
      { "@type": "City", name: "Луцьк" },
      { "@type": "AdministrativeArea", name: "Луцький район" },
    ],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:00",
        closes: "18:00",
      },
    ],
    sameAs: brand.socials.map((item) => item.href),
  }

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
}
