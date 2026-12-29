import { ServiceRoute, serviceMetadata } from "@/lib/service-page"

export const metadata = serviceMetadata("remont-novobudovy")

export default function NewBuildRepairPage() {
  return <ServiceRoute slug="remont-novobudovy" />
}
