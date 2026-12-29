import { ServiceRoute, serviceMetadata } from "@/lib/service-page"

export const metadata = serviceMetadata("remont-budynku")

export default function HouseRepairPage() {
  return <ServiceRoute slug="remont-budynku" />
}
