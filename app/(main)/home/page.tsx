import DisconnectAll from "@/components/dashboard/DisconnectAll";
import { requirePageUser } from "@/lib/auth/service";
export const dynamic = "force-dynamic";

import RevenueSection from "@/components/dashboard/RevenueSection";
import AdherentOverviewSection from "@/components/dashboard/AdherentOverviewSection";
import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Dashboard - Tiger Gym",
};
export default async function HomePage() {
  await requirePageUser(true);
  return (
    <div className="relative h-full w-full">
      <div className="w-full max-w-6xl px-4 mx-auto">
        <div className="@container/main flex flex-1 flex-col">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <DisconnectAll />
            <RevenueSection />
            <AdherentOverviewSection />
          </div>
        </div>
      </div>
    </div>
  );
}
