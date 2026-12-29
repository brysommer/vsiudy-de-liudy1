import { ServiceRoute, serviceMetadata } from "@/lib/service-page"

export const metadata = serviceMetadata("remont-lutskyi-raion")

export default function DistrictRepairPage() {
  return <ServiceRoute slug="remont-lutskyi-raion" />
}
