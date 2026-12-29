import type { MetadataRoute } from "next"
import { services } from "@/config/services"
import { absoluteUrl } from "@/config/seo"

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  const paths = ["/", "/rozrakhunok", "/poslugy", ...services.map((item) => `/${item.slug}`)]

  return paths.map((path) => ({
    url: absoluteUrl(path),
    lastModified: now,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : path === "/rozrakhunok" || path === "/poslugy" ? 0.8 : 0.7,
  }))
}
