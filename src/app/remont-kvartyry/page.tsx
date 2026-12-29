import { ServiceRoute, serviceMetadata } from "@/lib/service-page"

export const metadata = serviceMetadata("remont-kvartyry")

export default function ApartmentRepairPage() {
  return <ServiceRoute slug="remont-kvartyry" />
}
