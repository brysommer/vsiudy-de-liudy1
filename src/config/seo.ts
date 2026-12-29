export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3456").replace(/\/$/, "")

export const siteName = "Всюди, де люди"

export function absoluteUrl(path = "/"): string {
  if (path === "/") return siteUrl
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`
}
