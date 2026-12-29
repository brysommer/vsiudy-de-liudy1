import { ServiceRoute, serviceMetadata } from "@/lib/service-page"

export const metadata = serviceMetadata("remont-vtorynky")

export default function SecondaryRepairPage() {
  return <ServiceRoute slug="remont-vtorynky" />
}
