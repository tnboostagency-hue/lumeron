import type { Metadata } from "next";
import ServiceProfilePage from "@/components/sections/service-profile-page";
import { serviceProfile } from "@/lib/service-profile";

const service = serviceProfile.find((entry) => entry.slug === "smart-infrastructure")!;
export const metadata: Metadata = {
  title: `${service.name.en} | Lumeron`,
  description: service.summary.en,
};

export default function Page() {
  return <ServiceProfilePage slug="smart-infrastructure" />;
}
