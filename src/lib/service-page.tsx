import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ServiceView } from "@/components/ServiceView"
import { serviceBySlug } from "@/config/services"

export function serviceMetadata(slug: string): Metadata {
  const page = serviceBySlug(slug)
  if (!page) return {}
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: `/${page.slug}` },
  }
}

export function ServiceRoute({ slug }: { slug: string }) {
  const page = serviceBySlug(slug)
  if (!page) notFound()
  return <ServiceView page={page} />
}
